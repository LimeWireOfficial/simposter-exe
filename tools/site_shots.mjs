// Front pages of our own sites for the banner montage (dpr 2, 1280x784).
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const args = process.argv.slice(2), bare = args.includes('--bare');
const [out, ...urls] = args.filter(a => a !== '--bare');
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
for (const u of urls) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 784 }, deviceScaleFactor: 2, locale: 'en-US', timezoneId: 'America/Los_Angeles',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' });
  const p = await ctx.newPage();
  try {
    await p.goto(u, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
    await p.waitForTimeout(2500);
    for (const s of ['#onetrust-accept-btn-handler', 'button:has-text("Accept")', 'button:has-text("Got it")', 'button:has-text("OK")'])
      await p.locator(s).first().click({ timeout: 800 }).catch(() => {});
    await p.waitForTimeout(800);
    // --bare: the site as it was before the game strip existed (our own promo strip and third-party ads removed)
    if (bare) await p.evaluate(() => {
      document.querySelectorAll('.wtb_banner, .lw_promo, [id^="mv-"], [class*="mediavine"], [class*="mv-"], iframe').forEach(n => n.remove());
      if (document.body) document.body.style.paddingTop = '0px';
    });
    await p.waitForTimeout(300);
    const name = new URL(u).hostname.replace(/^www\./, '').replace(/\./g, '_');
    await p.screenshot({ path: `${out}/${name}${bare ? '_bare' : ''}.png` });
    console.log(name);
  } catch (e) { console.log('ERR', u, e.message); }
  await ctx.close();
}
await b.close();
