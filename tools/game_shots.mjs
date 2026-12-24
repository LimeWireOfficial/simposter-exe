// Real Who's the Bot? screens with our own scripted game state, for the film.
// Starts the game server (WTB_DIR: a checkout of the Who's the Bot? game, not included) offline (no LLM, no Mongo) and feeds the page
// a fake socket, the same way its UI tests do (test-ui/layout.mjs).
//   node tools/game_shots.mjs gen/act2b/shots.json   -> one PNG per entry
// shots.json: [{ "out": "gen/act2b/g_ask.png", "state": {...} | null, "stats": {...}, "w": 1280, "h": 784, "click": ".sad" }]
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const GAME = process.env.WTB_DIR;
if (!GAME) throw new Error('set WTB_DIR to a checkout of the game; the rendered shots ship in the media pack (gen/*/game*)');
const shots = JSON.parse(readFileSync(process.argv[2]));
const PORT = 8000 + Math.floor(Math.random() * 900), BASE = `http://127.0.0.1:${PORT}`;
const srv = spawn(process.execPath, ['src/server.ts'], {
  cwd: GAME,
  env: { ...process.env, PORT: String(PORT), SESSION_SECRET: 'film', LLM_PROVIDER: 'offline', MONGO_URL: '', ALLOWED_ORIGINS: BASE },
  stdio: ['ignore', 'ignore', 'inherit'],
});
try {
  for (let i = 0; !(await fetch(BASE + '/').then(r => r.ok, () => false)); i++) { if (i > 100) throw new Error('no server'); await sleep(100); }
  const browser = await chromium.launch({ channel: 'chrome' });
  for (const sh of shots) {
    const ctx = await browser.newContext({ viewport: { width: sh.w || 1280, height: sh.h || 784 }, deviceScaleFactor: sh.dsf || 2, bypassCSP: true });
    const page = await ctx.newPage();
    page.on('pageerror', e => console.log('ERR', sh.out, e.message));
    await page.addInitScript(() => {
      for (const [k, v] of Object.entries({ 'wtb-skin': 'crt', 'wtb-tut': '1', 'wtb-lang': 'en', 'wtb-cookie': '1', 'wtb-tour': '1', 'wtb-seen-tour': '1', 'wtb-mute': '1' })) localStorage.setItem(k, v);
    });
    await page.route(/\/api\/(visit|ev|keep)\b|google-analytics|googletagmanager/, r => r.fulfill({ status: 204, body: '' }));
    if (sh.stats) await page.route('**/api/stats*', async r => {
      const j = await r.fetch().then(x => x.json()).catch(() => null);
      if (!j) return r.abort().catch(() => {});
      await r.fulfill({ json: { ...j, ...sh.stats } }).catch(() => {});
    });
    if (sh.state) await page.routeWebSocket(/\/ws$/, ws => {
      const s = { ...sh.state, serverNow: Date.now(), deadline: Date.now() + (sh.left || 14) * 1000 };
      setTimeout(() => ws.send(JSON.stringify({ t: 'state', s })), 50);
      ws.onMessage(() => {});
    });
    else await page.routeWebSocket(/\/ws$/, ws => ws.onMessage(() => {}));
    await page.goto(BASE + '/');
    await page.waitForSelector(sh.state ? '#app .layout, #app .grow-win, #app .lobby' : '#app .home', { timeout: 8000 }).catch(() => {});
    await page.evaluate(() => document.querySelectorAll('#modal .modal-bg').forEach(m => m.remove()));
    await page.evaluate(() => Promise.race([Promise.all(document.getAnimations().filter(a => a.effect?.getComputedTiming().iterations !== Infinity).map(a => a.finished.catch(() => {}))), new Promise(r => setTimeout(r, 4000))]));
    await sleep(sh.wait || 400);
    if (sh.click && await page.$(sh.click)) { await page.click(sh.click); await sleep(500); }
    await page.evaluate(() => document.querySelectorAll('#modal .modal-bg').forEach(m => m.remove()));
    // the game's own LimeTron case would be a monitor inside our monitor: keep only its screen
    await page.addStyleTag({ content: `#frame{padding:0!important;border-radius:0!important;background:#0d120c!important;box-shadow:none!important;max-width:none!important;max-height:none!important;margin:0!important}
      #screen{margin:0!important;border-radius:0!important;box-shadow:none!important;animation:none!important}
      .glass,#chin,.postit{display:none!important}` + (sh.css || '') });
    await sleep(150);
    if (sh.fill) { await page.fill(sh.fill[0], sh.fill[1]).catch(e => console.log('fill', e.message)); await sleep(150); }
    if (sh.clock) await page.evaluate(c => document.querySelectorAll('.clock').forEach(n => {
      n.textContent = c;
      new MutationObserver(() => { if (n.textContent !== c) n.textContent = c; }).observe(n, { childList: true, characterData: true, subtree: true });
    }), sh.clock);
    if (sh.js) await page.evaluate(sh.js); // e.g. scroll the chat log to its end
    await sleep(100);
    mkdirSync(dirname(sh.out), { recursive: true });
    await page.screenshot({ path: sh.out });
    console.log(sh.out);
    await ctx.close();
  }
  await browser.close();
} finally { srv.kill(); }
