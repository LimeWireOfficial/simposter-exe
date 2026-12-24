// Real anonymous upload of not_virus.exe to limewire.com, screenshots at each stage (dpr 2, 1280x784).
import { chromium } from 'playwright';
const [out, file] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome' });
const ctx = await b.newContext({ viewport: { width: 1280, height: 784 }, deviceScaleFactor: 2, locale: 'en-US', timezoneId: 'America/Los_Angeles',
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' });
const p = await ctx.newPage();
await p.goto('https://limewire.com/', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
await p.waitForTimeout(2000);
for (const s of ['#onetrust-accept-btn-handler', 'button:has-text("Accept")', 'button:has-text("Got it")'])
  await p.locator(s).first().click({ timeout: 800 }).catch(() => {});
await p.evaluate(() => document.querySelectorAll('.wtb_banner, .lw_promo, [id^="mv-"], iframe').forEach(n => n.remove()));
await p.screenshot({ path: `${out}/u0.png` });
const inputs = await p.locator('input[type=file]').count();
console.log('file inputs', inputs);
await p.locator('input[type=file]').first().setInputFiles(file);
for (let i = 1; i <= 120; i++) {
  await p.waitForTimeout(250);
  await p.screenshot({ path: `${out}/u${i}.png` });
  const pc = await p.evaluate(() => [...document.querySelectorAll('*')].filter(n => !n.children.length && /^\d+%$/.test(n.textContent.trim())).map(n => n.textContent.trim()).join(','));
  console.log(i, pc);
  if (i > 4 && !/%/.test(pc)) break;
}
await p.waitForTimeout(4000);
await p.screenshot({ path: `${out}/done.png` });
await p.locator('button:has-text("Share")').first().click();
await p.waitForTimeout(1500);
await p.screenshot({ path: `${out}/share.png` });
const link = await p.evaluate(() => [...document.querySelectorAll('input')].map(i => i.value).filter(v => /limewire\.com/.test(v)).join(' '));
console.log('LINK', link, await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(-600)));
await p.locator('button:has-text("Copy")').first().click().catch(e => console.log('nocopy', e.message));
await p.waitForTimeout(600);
await p.screenshot({ path: `${out}/copied.png` });
await b.close();
