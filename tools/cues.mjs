// Rewrite renders/<scene>.cues.json from the scene without re-rendering frames (sound-only edits).
//   node tools/cues.mjs scenes/act3a/index.html   -> then: python3 tools/mix.py renders/act3a.mp4 --voice-norm
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'fs';
import { pathToFileURL } from 'url';
import { basename, dirname, resolve } from 'path';
const scene = resolve(process.argv[2]);
const out = resolve(`renders/${basename(dirname(scene))}.cues.json`);
const b = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto(pathToFileURL(scene).href);
await p.waitForFunction(() => window.__ready);
await p.evaluate(() => window.__ready);
const duration = await p.evaluate(() => window.__duration), cues = await p.evaluate(() => window.__cues);
let from = 0, to = duration;
try { ({ from, to } = JSON.parse(readFileSync(out, 'utf8'))); } catch {}
writeFileSync(out, JSON.stringify({ duration, from, to, cues }, null, 1));
console.log(out, cues.length, 'cues');
await b.close();
