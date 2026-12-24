#!/usr/bin/env node
// Frame-exact capture of a timeline scene.
//   node tools/capture.mjs scenes/act1/index.html --out renders/act1.mp4 [--fps 30] [--from 0] [--to 100]
//   node tools/capture.mjs scenes/act1/index.html --stills 1,12.5,40   -> preview/<scene>-<t>.jpg
// Writes <out>.cues.json with the scene's audio cues (consumed by tools/mix.py).
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, basename, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};
const scenePath = resolve(args[0]);
const fps = Number(opt('fps', 30));
const W = Number(opt('w', 1920)), H = Number(opt('h', 1080));

const browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text()); });
page.on('pageerror', e => console.error('[pageerror]', e.message));
await page.goto(pathToFileURL(scenePath).href);
await page.waitForFunction(() => window.__ready);
await page.evaluate(() => window.__ready);
const duration = await page.evaluate(() => window.__duration);
const cues = await page.evaluate(() => window.__cues);
const sceneName = basename(dirname(scenePath));

const stills = opt('stills');
if (stills) {
  mkdirSync('preview', { recursive: true });
  for (const t of stills.split(',').map(Number)) {
    await page.evaluate(t => window.__render(t), t);
    const f = `preview/${sceneName}-${t}.jpg`;
    await page.screenshot({ path: f, type: 'jpeg', quality: 85 });
    console.log(f);
  }
  await browser.close();
  process.exit(0);
}

const out = resolve(opt('out', `renders/${sceneName}.mp4`));
const from = Number(opt('from', 0)), to = Number(opt('to', duration));
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out.replace(/\.mp4$/, '.cues.json'), JSON.stringify({ duration, from, to, cues }, null, 1));

const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });

const frames = Math.round((to - from) * fps);
const t0 = Date.now();
for (let f = 0; f < frames; f++) {
  const t = from + f / fps;
  await page.evaluate(t => window.__render(t), t);
  const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (f % (fps * 5) === 0) process.stderr.write(`\r${sceneName} ${t.toFixed(1)}/${to}s  ${((Date.now() - t0) / 1000).toFixed(0)}s elapsed`);
}
ff.stdin.end();
await new Promise(r => ff.on('close', r));
await browser.close();
console.error(`\n${out}`);
