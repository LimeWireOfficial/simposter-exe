#!/usr/bin/env node
// Print a scene's timeline marks (window.__S.T) and duration: node tools/marks.mjs scenes/act3a/index.html
import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const browser = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('pageerror', e => console.error('[pageerror]', e.message));
page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text()); });
await page.goto(pathToFileURL(resolve(process.argv[2])).href);
await page.waitForFunction(() => window.__ready, null, { timeout: 60000 });
await page.evaluate(() => window.__ready);
const r = await page.evaluate(() => ({ d: window.__duration, T: window.__S.T }));
console.log(`duration ${r.d.toFixed(2)}`);
console.log(Object.entries(r.T).sort((a, b) => a[1] - b[1]).map(([k, v]) => `${k}=${v.toFixed(2)}`).join('  '));
await browser.close();
