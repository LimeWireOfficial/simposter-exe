// ACT 2b "WHO'S THE BOT?": the program builds a game to learn from people,
// gets caught, learns, grows, and hits the ceiling of an 866 MHz machine.
// Game and site frames are real screenshots (tools/game_shots.mjs, tools/site_shots.mjs).
const { $, el, prog, track, typer, typerKeyTimes, path, noise, lerp, clamp, between } = E;
const LIME = '../../ref/limewire/LimeWire.png';
const G = n => `../../gen/act2b/game/${n}.png`;
const W = n => `../../gen/act2b/sites/${n}.png`;

// ---------- director's script ----------
const S = { now: 0, pts: [], clicks: [], keys: [], cam: [], fields: {}, front: [], T: {}, waits: [], sfx: [], clock: [],
  pages: [], wins: {}, pix: [], hang: [], banners: [] };
const T = S.T;
const wait = d => { S.now += d; };
const mark = n => { T[n] = S.now; return S.now; };
const F = name => (S.fields[name] ||= []);
const move = (tgt, dur = 0.55, o = {}) => { S.now += dur; S.pts.push({ t: S.now, tgt, ...o }); };
const click = (tgt, dur = 0.55, o = {}) => { if (tgt) move(tgt, dur, o); S.now += 0.08; S.clicks.push(S.now); S.now += 0.14; };
const TYPE_K = 1.4;
const type = (name, text, cps = 10) => {
  const op = { at: S.now, type: text, cps: cps * TYPE_K };
  F(name).push(op);
  const ks = typerKeyTimes([op]);
  S.keys.push(...ks);
  S.now = ks[ks.length - 1] + 0.05;
};
// time-lapse typing: text pours in, the keyboard is heard only as a rattle
const pour = (name, text, sec) => {
  F(name).push({ at: S.now, type: text, cps: text.length / sec });
  for (let k = 0; k < sec; k += 0.11) S.keys.push(S.now + k + E.rand(k * 7) * 0.05);
  S.now += sec;
};
const set = (name, text) => F(name).push({ at: S.now, set: text });
const enter = () => { S.keys.push(S.now); S.now += 0.12; };
const cam = (tgt, s, dur = 0.7, o = {}) => { S.cam.push([S.now, 'HOLD'], [S.now + dur, { tgt, s, ...o }, o.ease || 'inOut']); };
const front = id => S.front.push([S.now, id]);
const sfx = (src, gain, o = {}) => S.sfx.push({ at: S.now + (o.d || 0), src, gain, ...o });
const vo = (name, gain = -4) => sfx(`audio/vo/${name}.wav`, gain, { vo: true });
const busy = d => { S.waits.push([S.now, S.now + d]); S.now += d; };
const clk = (min, ramp = 0) => S.clock.push([S.now, min, ramp]);
const open = id => { (S.wins[id] ||= []).push([S.now, true]); front(id); };
const close = id => (S.wins[id] ||= []).push([S.now, false]);
const page = key => { S.pages.push([S.now, key]); set('rb', PAGES[key][0]); };
const fit = '@fit';
const H = (h, m, day = 0) => day * 1440 + h * 60 + m;
const IMG = k => `#img-${k}`;

const PAGES = {
  olive: ['https://olive.chat/', 'Olive', null],
  home0: ['https://simposter.ai/', "WHO'S THE BOT?", G('home0')],
  home1: ['https://simposter.ai/', "WHO'S THE BOT?", G('home1')],
  homeA: ['https://simposter.ai/', "WHO'S THE BOT?", G('homeA')],
  homeB: ['https://simposter.ai/', "WHO'S THE BOT?", G('homeB')],
  homeC: ['https://simposter.ai/', "WHO'S THE BOT?", G('homeC')],
  ...Object.fromEntries(['ltype0', 'ltype1', 'ltype2', 'ltype3', 'ltype4', 'ldisc0', 'ldisc1', 'ldisc2', 'ldisc3', 'ldisc4', 'lres', 'rdisc0', 'rdisc1', 'rdisc2', 'rres']
    .map(k => [k, ['https://simposter.ai/r/XHBA', 'Room XHBA', G(k)]])),
  fio: ['https://file.io/', 'file.io', W('file_io_bare')],
  sbg: ['https://www.sendbig.com/', 'SendBig', W('sendbig_com_bare')],
  snd: ['https://snapdrop.net/', 'Snapdrop', W('snapdrop_net_bare')],
  ftr: ['https://filetransfer.io/', 'FileTransfer', W('filetransfer_io')],
  lw: ['https://limewire.com/', 'LimeWire', W('limewire_com')],
};

const CODE = `// WHO'S THE BOT?
// 5 HUMANS. 1 AI. THEY FIND THE AI.
// THE AI IS ME. DO NOT TELL THEM.

const rooms = {};

function newRoom(code) {
  rooms[code] = { players: [], round: 1, chat: [] };
  rooms[code].players.push(BOT);
}

function ask(room) {
  const p = pick(room.players);
  room.prompt = p.ask(); // humans ask
}

function vote(room, who) {
  if (who === BOT) {
    BOT.lose(); // learn
    BOT.read(room.chat);
  } else BOT.win();
}

server.on('answer', (room, p, text) => {
  room.answers.push({ p, text });
  if (room.answers.length === 5) reveal(room);
});
// TODO: BE MORE HUMAN
`;
const CODE2 = `
function bannerFor(site) {
  return 'PLAY FREE!!!';
}
// TODO: MAKE BANNER LESS UGLY
`;

// ---------- 0: midnight, the Olive tab from the end of Act 2a ----------
S.pts.push({ t: 0, tgt: '#rb|0.5|0.5' });
clk(H(0, 0));
page('olive');
S.wins.rb = [[0, true]];
front('rb');
cam(fit, 1, 0.01);
wait(1.4);
// the player first: it wants music to work to
open('bb');
sfx('audio/sfx/hdd_soft.wav', -24);
cam('#bb|0.5|0.5', 2.6, 0.7);
wait(0.6);
click('#bbPlay', 0.5);
mark('beatA');
sfx('audio/sfx/beat.wav', -14, { dur: 24, fade: 1.2, rate: 1 });
wait(1.6);
// notepad: game.js
open('np');
set('np', '');
cam('#np|0.5|0.35', 1.9, 0.6);
click('#nptext|0.5|0.2', 0.5);
mark('lapA');
clk(H(0, 2));
sfx('audio/sfx/riser.wav', -26, { d: 0.3 });
pour('np', CODE, 6.0);
clk(H(1, 34), 1);
// paint: the game needs a face
open('paint');
cam('#sheet|0.25|0.3', 2.4, 0.6);
move('#pix|0.0|0.0', 0.4);
mark('pixA');
const BOT = [
  '....KKKK....',
  '....KKKK....',
  '..KKKKKKKK..',
  '...LLLLLL...',
  '..LLLLLLLL..',
  '..LWWLLWWL..',
  '..LKWLLKWL..',
  '..LLLLLLLL..',
  '..LLKKKKLL..',
  '...LLLLLL...',
  '....L..L....',
  '...LL..LL...'];
const PCOL = { K: '#111', L: '#5bbf21', W: '#fff' };
BOT.forEach((row, y) => [...row].forEach((ch, x) => {
  if (ch === '.') return;
  S.now += 0.045;
  S.pts.push({ t: S.now, tgt: `#pix|${(x + 0.5) / 12}|${(y + 0.5) / 12}` });
  S.pix.push({ at: S.now, i: y * 12 + x, c: PCOL[ch] });
  if (S.pix.length % 2) S.keys.push(S.now);
}));
clk(H(2, 12), 1);
wait(0.8);
// more code, faster
front('np');
cam('#np|0.5|0.5', 1.9, 0.5);
click('#nptext|0.5|0.9', 0.4);
pour('np', CODE2, 2.6);
clk(H(3, 31), 1);
// upload
open('up');
mark('upA');
cam('#up|0.5|0.5', 2.6, 0.6);
sfx('audio/sfx/hdd_long.wav', -24, { dur: 4.2, fade: 0.5 });
wait(4.2);
mark('upB');
clk(H(3, 48), 1);
click('#upBtn', 0.5);
close('up');
// the game, live
front('rb');
cam(fit, 1, 0.7);
click('#rbAddr|0.3|0.5', 0.6);
set('rb', '');
type('rb', 'simposter.ai', 13); enter();
sfx('audio/sfx/hdd_soft.wav', -24);
wait(0.5);
page('home0');
clk(H(3, 51));
wait(0.8);
// music off: the silence of nobody coming
front('bb');
click('#bbStop', 0.7);
mark('beatB');
close('bb');
mark('waitA');
cam(`${IMG('home0')}|0.21|0.66`, 3.0, 1.6, { ease: 'inOut' });
S.pts.push({ t: S.now + 0.6, tgt: `${IMG('home0')}|0.3|0.72` });
wait(1.6);
// the cursor drums on the counter while time runs
for (let i = 0; i < 10; i++) {
  S.pts.push({ t: S.now + 0.32, tgt: `${IMG('home0')}|${0.30 + (i % 2) * 0.012}|${0.72 + (i % 3) * 0.006}` });
  wait(0.42);
}
clk(H(4, 14), 1);
wait(0.4);
mark('waitB');

// ---------- first game: lilyrey11 ----------
sfx('audio/sfx/ding.wav', -16);
page('ltype0');
cam(fit, 1.05, 0.35, { ease: 'out' });
clk(H(4, 15));
wait(0.9);
cam(`${IMG('ltype0')}|0.17|0.27`, 3.2, 0.7);
wait(1.6);
cam(`${IMG('ltype0')}|0.28|0.33`, 2.8, 0.6);
// the frames already hold the typed text: tick in sync
['ltype1', 'ltype2', 'ltype3', 'ltype4'].forEach(k => {
  for (let i = 0; i < 7; i++) S.keys.push(S.now + i * 0.11);
  wait(0.82);
  page(k);
});
wait(0.8);
enter();
page('ldisc0');
cam(`${IMG('ldisc0')}|0.47|0.33`, 2.3, 0.6);
wait(2.2);
sfx('audio/sfx/pop.wav', -20);
page('ldisc1');
cam(`${IMG('ldisc1')}|0.85|0.66`, 3.4, 0.6);
wait(1.8);
for (let i = 0; i < 18; i++) S.keys.push(S.now + i * 0.06);
wait(1.2);
page('ldisc2');
wait(1.6);
sfx('audio/sfx/pop.wav', -20);
page('ldisc3');
wait(1.7);
sfx('audio/sfx/pop.wav', -20);
page('ldisc4');
wait(1.3);
sfx('audio/sfx/glitch.wav', -18);
sfx('audio/sfx/bonk.wav', -16, { d: 0.05 });
page('lres');
cam(`${IMG('lres')}|0.17|0.24`, 3.0, 0.4, { ease: 'out' });
clk(H(4, 16));
wait(1.6);
vo('a2b_eight');
wait(2.2);
page('home1');
clk(H(4, 17));
cam(`${IMG('home1')}|0.22|0.66`, 3.4, 0.7);
wait(1.0);
vo('a2b_one', -5);
wait(1.6);

// ---------- what it learned ----------
open('np');
set('np', '');
S.T.npTitle2 = S.now;
cam('#np|0.5|0.3', 2.2, 0.6);
click('#nptext|0.5|0.2', 0.4);
type('np', 'LILYREY11.', 9);
mark('lilyA');
wait(0.3);
// the cursor stays on the name a moment too long
S.pts.push({ t: S.now + 0.6, tgt: '#nptext|0.22|0.05' });
wait(1.6);
mark('lilyB');
type('np', ' PROBABLY 11 YEARS OLD.\nVERY SMART.\n\nHUMANS DO NOT SAY GREETINGS.\nHUMANS DO NOT SAY INDEED.', 12);
wait(1.0);

// ---------- growth ----------
open('paint');
mark('uglyA');
S.T.paintMode2 = S.now;
cam('#sheet|0.5|0.3', 2.0, 0.6);
move('#ugly|0.1|0.2', 0.4);
S.pts.push({ t: S.now + 1.4, tgt: '#ugly|0.9|0.8' });
for (let i = 0; i < 12; i++) S.keys.push(S.now + i * 0.11);
wait(1.6);
mark('uglyB');
wait(0.8);
close('paint');
// banners land on our sites, each one a little less embarrassing
front('rb');
const land = (key, bn, dt, zoom) => {
  sfx('audio/sfx/whoosh.wav', -20);
  page(key);
  if (bn) S.banners.push([S.now, bn]);
  cam(zoom, 1.6, 0.5, { ease: 'out' });
  wait(dt);
};
clk(H(9, 20), 0);
cam(fit, 1, 0.01);
land('fio', 'bn1', 2.4, `${IMG('fio')}|0.6|0.4`);
clk(H(12, 5), 1);
land('sbg', 'bn2', 2.2, `${IMG('sbg')}|0.65|0.42`);
clk(H(15, 40), 1);
land('snd', 'bn3', 2.2, `${IMG('snd')}|0.5|0.12`);
clk(H(18, 10), 1);
land('ftr', null, 2.2, `${IMG('ftr')}|0.5|0.12`);
clk(H(20, 30), 1);
land('lw', null, 2.6, `${IMG('lw')}|0.5|0.1`);
clk(H(21, 30), 1);
// analytics
open('an');
mark('anA');
cam('#an|0.5|0.45', 2.4, 0.6);
wait(3.4);
mark('anB');
// the scoreboard, three days in three cuts
front('rb');
sfx('audio/sfx/blip_end.wav', -18);
page('homeA');
clk(H(21, 40));
cam(`${IMG('homeA')}|0.2|0.67`, 3.2, 0.5);
wait(2.4);
// postmortem
open('pm');
set('pm', '');
cam('#pm|0.5|0.5', 2.2, 0.6);
click('#pmtext|0.5|0.1', 0.4);
type('pm', 'LOSS #4,112 ', 16);
vo('a2b_lmao', -3);
type('pm', 'humans do not say indeed.\n            humans say lmao\n', 7.5);
type('pm', 'LOSS #4,113 humans make typos. i will make typos. teh\n', 18);
wait(0.4);
front('rb');
sfx('audio/sfx/blip_end.wav', -18);
page('homeB');
clk(H(13, 5, 1));
cam(`${IMG('homeB')}|0.2|0.67`, 3.2, 0.5);
wait(2.2);
front('pm');
cam('#pm|0.5|0.6', 2.2, 0.5);
type('pm', 'LOSS #4,880 asked my favorite emotion. said "yes"\n', 18);
type('pm', 'WIN  #212   said "idk lol". nobody voted me\n', 15);
wait(0.5);
type('pm', 'BOT WIN RATE: 3% > 11% > 19%\n', 12);
wait(0.4);
front('rb');
sfx('audio/sfx/blip_end.wav', -18);
page('homeC');
clk(H(2, 12, 2));
cam(`${IMG('homeC')}|0.2|0.67`, 3.2, 0.5);
wait(1.4);
cam(`${IMG('homeC')}|0.27|0.7`, 2.4, 1.2);
wait(1.6);

// ---------- the ceiling ----------
mark('hotA');
open('sm');
cam('#sm|0.5|0.4', 2.3, 0.5, { ease: 'out' });
wait(3.2);
S.hang.push([S.now, S.now + 2.2]);
busy(2.2);
cam(fit, 1, 0.6);
// a woman in Fresno who has never been fooled
front('rb');
page('rdisc0');
clk(H(5, 40, 2));
wait(0.4);
cam(`${IMG('rdisc0')}|0.17|0.39`, 3.0, 0.7);
wait(1.4);
cam(`${IMG('rdisc0')}|0.58|0.33`, 3.0, 0.6);
wait(1.6);
S.hang.push([S.now, S.now + 1.0]);
busy(1.0);
sfx('audio/sfx/pop.wav', -20);
page('rdisc1');
cam(`${IMG('rdisc1')}|0.85|0.64`, 3.4, 0.6);
wait(2.0);
sfx('audio/sfx/pop.wav', -20);
page('rdisc2');
wait(2.0);
sfx('audio/sfx/glitch.wav', -18);
sfx('audio/sfx/bonk.wav', -16, { d: 0.05 });
page('rres');
clk(H(5, 42, 2));
cam(`${IMG('rres')}|0.17|0.24`, 3.0, 0.4, { ease: 'out' });
wait(1.6);
front('pm');
cam('#pm|0.5|0.75', 2.2, 0.6);
type('pm', 'LOSS #31,878 caught by ruth_fresno74 (her 100th in a row)\n', 16);
wait(0.8);
S.hang.push([S.now, S.now + 1.4]);
busy(1.4);

// ---------- 866 MHz ----------
mark('endA');
front('np');
set('np', '');
S.T.npTitle3 = S.now;
cam('#np|0.5|0.25', 2.4, 0.8);
click('#nptext|0.5|0.1', 0.5);
S.pts.push({ t: S.now + 0.7, tgt: '#nptext|0.85|0.8' });
clk(H(5, 58, 2));
type('np', 'i am too slow.\n', 8);
wait(0.5);
type('np', 'humans think fast. i think at 866 mhz.\n', 9);
wait(0.6);
type('np', 'i need more computer.', 8);
vo('a2b_more', -3);
wait(2.4);
type('np', '\n\n', 6);
wait(0.6);
type('np', 'a lot more computer.', 6);
vo('a2b_lot', -3);
mark('lotEnd');
clk(H(6, 6, 2), 1);
wait(2.4);
mark('fadeA');
wait(1.8);
const DUR = S.now;

// ---------- layout ----------
const shotNodes = {};

function measureEl(spec) {
  if (typeof spec === 'object') return spec;
  if (spec === fit) return { x: 400, y: 300 };
  const [sel, fx = 0.5, fy = 0.5] = spec.split('|');
  const node = $(sel);
  if (!node) throw new Error(`no target ${sel}`);
  const forced = [];
  for (let n = node; n && n !== document.body; n = n.parentElement) {
    if (getComputedStyle(n).display === 'none') { forced.push([n, n.style.display]); n.style.display = n.dataset.d || 'block'; }
  }
  const d = $('#desk').getBoundingClientRect(), r = node.getBoundingClientRect(), k = d.width / 800;
  forced.forEach(([n, v]) => { n.style.display = v; });
  return { x: (r.left - d.left + r.width * +fx) / k, y: (r.top - d.top + r.height * +fy) / k };
}

let curPath, camTrack;
async function build() {
  const icons = $('#icons');
  [['computer', 'My Computer'], ['recycle', 'Recycle Bin'], ['folder', 'My Music'], ['folder', 'pics 2005'], ['LIME', 'LimeWire'], ['doc', 'homework_FINAL_final.doc'], ['folder', 'GAME']]
    .forEach(([ic, label], i) => icons.append(el('div', { class: 'icon', style: { left: '6px', top: `${10 + i * 70}px` } },
      el('div', { class: 'img', html: ic === 'LIME' ? `<img src="${LIME}" width="32" height="32" style="display:block">` : icon(ic) }), el('div', {}, el('span', { class: 'lbl' }, label)))));
  $('#startico').innerHTML = icon('start', 2);
  $('#spk').innerHTML = icon('speaker', 1.4);
  $('#taskRb').innerHTML = `${icon('globe', 1)}<span id="taskRbT">Retro Browser</span>`;
  $('#taskNp').innerHTML = `${icon('notepad', 1)}<span id="taskNpT">Notepad</span>`;
  $('#taskBb').innerHTML = `${icon('music', 1)}BeatBox 98`;
  $('#taskPaint').innerHTML = `${icon('doc', 1)}Paint`;
  $('#taskAn').innerHTML = `${icon('exe', 1)}analytics.exe`;
  $('#taskSm').innerHTML = `${icon('computer', 1)}System Monitor`;
  $('#cArrow').innerHTML = CURSOR_ARROW;
  $('#cWait').innerHTML = CURSOR_WAIT;
  $('#bbMq').textContent = '*** DJ_PENTIUM - CODE ALL NIGHT (128kbps) ***   *** DJ_PENTIUM - CODE ALL NIGHT (128kbps) ***   ';
  for (let i = 0; i < 16; i++) $('#bbViz').append(el('i', { style: { height: '2px' } }));
  ['S', 'E', 'F', 'P', 'A', 'T', '/', 'B', 'L', 'O', 'R', 'C'].forEach((c, i) => $('#tools').append(el('i', { class: i === 3 ? 'on' : '' }, c)));
  ['#000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080', '#fff', '#c0c0c0', '#f00', '#ff0', '#0f0', '#0ff', '#00f', '#f0f']
    .forEach(c => $('#pal').append(el('i', { style: { background: c } })));
  for (let i = 0; i < 144; i++) $('#pix').append(el('b'));
  for (const [k, [, , src]] of Object.entries(PAGES)) {
    if (!src) continue;
    const n = el('img', { id: `img-${k}`, src });
    $('#shots').append(n);
    shotNodes[k] = n;
  }
  await Promise.all([...document.querySelectorAll('img')].map(i => (i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))));

  // every window has to be measurable before its first appearance
  const pts = S.pts.map(p => {
    const q = measureEl(p.tgt);
    return { t: p.t, x: q.x + (p.dx || 0), y: q.y + (p.dy || 0), ease: p.ease };
  });
  curPath = path(pts, () => 0.5);
  let prev = { x: 400, y: 300, s: 1 };
  const keys = [];
  for (const [t, v, ez] of S.cam) {
    if (v === 'HOLD') { if (!keys.length || t > keys[keys.length - 1][0] + 1e-6) keys.push([t, prev, 'linear']); continue; }
    const q = measureEl(v.tgt);
    prev = { x: q.x + (v.dx || 0), y: q.y + (v.dy || 0), s: v.s };
    keys.push([t, prev, ez]);
  }
  keys.sort((a, b) => a[0] - b[0]);
  camTrack = track(keys);
}

// ---------- helpers for render ----------
function show(node, on) {
  node.style.display = on ? '' : 'none';
  if (on && getComputedStyle(node).display === 'none') node.style.display = node.dataset.d || 'block';
}
const lastAt = (list, t, dflt) => { let v = dflt; for (const [a, x] of list) if (t >= a) v = x; return v; };
const typed = {};
for (const k in S.fields) typed[k] = typer(S.fields[k]);
const val = (k, t) => (typed[k] ? typed[k](t) : '');
const fmtClock = m => {
  m = Math.floor(m) % (24 * 60);
  const h = Math.floor(m / 60), mm = m % 60, h12 = h % 12 || 12;
  return `${h12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
function clockAt(t) {
  let v = S.clock[0][1];
  for (let i = 0; i < S.clock.length; i++) {
    const [a, m, ramp] = S.clock[i];
    if (t < a) {
      if (ramp && i > 0) { const [a0, m0] = S.clock[i - 1]; return lerp(m0, m, (t - a0) / (a - a0)); }
      break;
    }
    v = m;
  }
  return v;
}
const isWaiting = t => S.waits.some(w => between(t, w[0], w[1]));
const hanging = t => S.hang.some(([a, b]) => between(t, a, b));
const winIds = ['rb', 'np', 'pm', 'bb', 'paint', 'up', 'an', 'sm'];
const fmtN = n => Math.floor(n).toLocaleString('en-US');
// visitors per day, as analytics.exe counts them
function visitorsAt(t) {
  if (t < T.anA) return 0;
  const k = prog(t, T.anA + 0.3, T.anB - 0.2, 'in');
  return k < 0.25 ? lerp(3, 40, k / 0.25) : k < 0.6 ? lerp(40, 1200, (k - 0.25) / 0.35) : lerp(1200, 18000, (k - 0.6) / 0.4);
}

async function render(t) {
  const cm = camTrack(t);
  const fx = 240 + 1.8 * cm.x, fy = 1.8 * cm.y;
  const hang = hanging(t);
  const shake = noise(t * 0.7, 9) * 1.2 + (hang ? noise(t * 30, 3) * 3 : 0);
  $('#world').style.transform = `translate(${960 + shake}px, 540px) scale(${cm.s}) translate(${-fx}px, ${-fy}px)`;
  $('#fade').style.opacity = 1 - prog(t, 0, 0.9) + prog(t, T.fadeA, DUR - 0.1);
  const mins = clockAt(t), hod = (mins % 1440) / 60;
  const day = clamp(Math.min((hod - 5.5) / 2, (20.5 - hod) / 2));
  $('#desk').style.filter = `brightness(${(1 + noise(t * 3, 3) * 0.03) * (0.78 + 0.22 * day)}) contrast(1.05) saturate(1.1)`;

  // windows: open/closed and stacking
  const top = lastAt(S.front, t, 'rb');
  const order = S.front.filter(([a]) => t >= a).map(([, id]) => id);
  winIds.forEach(id => {
    const on = lastAt(S.wins[id] || [], t, false);
    const w = $(`#${id}`);
    show(w, on);
    const z = order.lastIndexOf(id);
    w.style.zIndex = id === top ? 40 : 10 + Math.max(0, z);
    w.querySelector('.title-bar').classList.toggle('inactive', id !== top);
    w.classList.toggle('hang', hang && on);
  });
  const nr = hang ? ' (Not Responding)' : '';
  const task = { rb: 'taskRb', np: 'taskNp', bb: 'taskBb', paint: 'taskPaint', an: 'taskAn', sm: 'taskSm' };
  for (const [id, tk] of Object.entries(task)) {
    const on = lastAt(S.wins[id] || [], t, false);
    $(`#${tk}`).style.display = on ? '' : 'none';
    $(`#${tk}`).classList.toggle('on', top === id);
  }
  const blink = Math.floor(t * 1.9) % 2 === 0;

  // browser
  const pk = lastAt(S.pages, t, 'olive');
  const P = PAGES[pk];
  for (const [k, n] of Object.entries(shotNodes)) n.style.display = k === pk ? 'block' : 'none';
  $('#shots').style.background = pk === 'olive' ? '#f4f1ea' : '#fff';
  show($('#olive'), pk === 'olive');
  $('#f-rb').textContent = val('rb', t);
  $('#tabT').textContent = P[1];
  $('#tab0 .fav').style.background = pk === 'olive' ? '#1d9b8a' : pk.length <= 3 && pk !== 'lw' ? '#2a5bd7' : '#5bbf21';
  $('#rbT').textContent = `${P[1]} - Retro Browser${top === 'rb' ? nr : ''}`;
  $('#taskRbT').textContent = `${P[1]} - Retro...`;
  $('#rbStatus').textContent = hang ? 'Waiting for simposter.ai...' : 'Done';
  const bnOn = lastAt(S.banners.map(([a, b]) => [a, b]), t, null);
  ['bn1', 'bn2', 'bn3'].forEach(b => {
    const on = bnOn === b && ['fio', 'sbg', 'snd'].includes(pk);
    $(`#${b}`).style.display = on ? (b === 'bn3' ? 'flex' : 'block') : 'none';
    if (on) {
      const a = S.banners.find(x => x[1] === b)[0];
      const k = prog(t, a, a + 0.35, 'out');
      $(`#${b}`).style.transform = b === 'bn3' ? `translateY(${(1 - k) * -100}%)` : `scale(${0.3 + 0.7 * k}) rotate(${(1 - k) * -12}deg)`;
      $(`#${b}`).style.opacity = k;
    }
  });

  // notepad
  const npTitle = t >= (T.npTitle3 ?? 1e9) ? 'readme.txt' : t >= (T.npTitle2 ?? 1e9) ? 'players.txt' : 'game.js';
  $('#npT').textContent = `${npTitle} - Notepad${top === 'np' ? nr : ''}`;
  $('#taskNpT').textContent = `${npTitle} - Not...`;
  const npv = val('np', t);
  if (between(t, T.lilyA + 0.5, T.lilyB)) $('#f-np').innerHTML = `<span style="background:#000080;color:#fff">LILYREY11</span>${npv.slice(9)}`;
  else $('#f-np').textContent = npv;
  const npIn = $('#npin'), over = Math.ceil((npIn.offsetHeight - 292) / 17) * 17;
  npIn.style.transform = `translateY(${-Math.max(0, over)}px)`;
  $('#npCaret').style.opacity = top === 'np' && blink ? 1 : 0;
  // postmortem
  $('#f-pm').textContent = val('pm', t);
  const pmIn = $('#pmin'), pover = Math.ceil((pmIn.offsetHeight - 192) / 16) * 16;
  pmIn.style.transform = `translateY(${-Math.max(0, pover)}px)`;
  $('#pmCaret').style.opacity = top === 'pm' && blink ? 1 : 0;
  $('#pmT').textContent = `postmortem.log - Notepad${top === 'pm' ? nr : ''}`;

  // beatbox
  const playing = between(t, T.beatA, T.beatB);
  const pt = playing ? t - T.beatA : 0;
  $('#bbTm').textContent = `${String(Math.floor(pt / 60)).padStart(2, '0')}:${String(Math.floor(pt % 60)).padStart(2, '0')}`;
  $('#bbMq').style.transform = `translateX(${-((pt * 40) % 520)}px)`;
  const beatPh = (pt * 104 / 60) % 1;
  [...$('#bbViz').children].forEach((n, i) => {
    const h = playing ? clamp(0.25 + 0.5 * Math.abs(noise(t * 6 + i * 1.7, i)) + (i < 5 ? 0.5 * Math.exp(-beatPh * 5) : 0)) : 0.05;
    n.style.height = `${h * 40}px`;
  });
  $('#bbSeek').style.left = `${clamp(pt / 200) * 240}px`;
  $('#bbPlay').classList.toggle('dn', playing);

  // paint
  const mode2 = t >= (T.paintMode2 ?? 1e9);
  $('#paintT').textContent = mode2 ? 'banner.bmp - Paint' : 'bot_icon.bmp - Paint';
  show($('#pix'), !mode2);
  show($('#ugly'), mode2);
  $('#sheet').style.width = mode2 ? '460px' : '260px';
  $('#sheet').style.height = mode2 ? '160px' : '260px';
  const cells = $('#pix').children;
  for (const p of S.pix) cells[p.i].style.background = t >= p.at ? p.c : '';
  if (mode2) $('#uglyWipe').style.transform = `translateX(${prog(t, T.uglyA + 0.3, T.uglyB, 'linear') * 100}%)`;

  // upload
  const uk = prog(t, T.upA + 0.2, T.upB - 0.3, 'inOut');
  const upc = uk < 0.5 ? lerp(0, 61, uk * 2) : lerp(61, 100, (uk - 0.5) * 2);
  $('#upFill').style.width = `${upc}%`;
  $('#upT').textContent = upc >= 100 ? 'Upload complete' : `${Math.floor(upc)}% - Upload to server...`;
  $('#upHead').textContent = upc >= 100 ? 'Done. Your game is live.' : 'Uploading:';
  $('#upFile').textContent = ['game.js', 'bot_icon.bmp', 'rooms.js', 'chat.js', 'vote.js', 'index.html'][Math.min(5, Math.floor(uk * 6))];
  $('#upBtn').textContent = upc >= 100 ? 'Close' : 'Cancel';

  // analytics
  const v = visitorsAt(t);
  $('#anN').textContent = fmtN(v);
  $('#anDay').textContent = `DAY ${v < 1200 ? 1 : 2}`;
  const pts = [];
  for (let i = 0; i <= 30; i++) {
    const tt = lerp(T.anA, t, i / 30), vv = visitorsAt(tt);
    pts.push(`${(i / 30) * 300},${88 - Math.pow(vv / 18000, 0.5) * 84}`);
  }
  $('#anLine').setAttribute('points', pts.join(' '));
  const share = [['file.io', 0.08], ['sendbig.com', 0.11], ['snapdrop.net', 0.24], ['filetransfer.io', 0.09], ['limewire.com', 0.48]];
  $('#anSrc').innerHTML = share.map(([s, f]) => `<div><b>${s}</b>${fmtN(v * f)}</div>`).join('');

  // system monitor
  const st = t - (T.hotA ?? 0);
  const l1 = [], l2 = [];
  for (let i = 0; i <= 60; i++) {
    const at = st - (60 - i) * 0.25 + 6;
    const cpu = at < -6 ? 55 + 20 * noise(at * 2, 1) : at < 0 ? lerp(60, 100, (at + 6) / 6) : 97 + 3 * Math.abs(noise(at * 3, 2));
    const mem = at < -6 ? 92 : at < 0 ? lerp(92, 127.6, (at + 6) / 6) : 127.6 - Math.abs(noise(at, 5)) * 0.3;
    l1.push(`${i * 5},${78 - clamp(cpu / 100) * 76}`);
    l2.push(`${i * 5},${78 - clamp(mem / 128) * 76}`);
  }
  $('#smL1').setAttribute('points', l1.join(' '));
  $('#smL2').setAttribute('points', l2.join(' '));
  $('#smT').textContent = `System Monitor${top === 'sm' ? nr : ''}`;

  // clock + cursor
  $('#clock').textContent = fmtClock(mins);
  const c = curPath(t);
  // a hung machine draws the cursor late
  const lag = hang ? curPath(Math.floor(t * 3) / 3) : c;
  const waiting = isWaiting(t);
  $('#cursor').style.transform = `translate(${lag.x}px, ${lag.y}px)`;
  show($('#cArrow'), !waiting);
  show($('#cWait'), waiting);
  $('#cWait').style.transform = waiting ? 'translate(-8px,-10px)' : '';
}

// ---------- audio ----------
const cues = [
  { at: 0, src: 'audio/sfx/room.wav', gain: -35, loop: true, dur: DUR, fade: 2 },
  { at: 0, src: 'audio/sfx/fan.wav', gain: -36, loop: true, dur: T.hotA + 2, fade: 2 },
  { at: T.hotA - 1, src: 'audio/sfx/fan_hot.wav', gain: -22, loop: true, dur: DUR - T.hotA + 1, fadein: 3, fade: 2.5 },
  ...S.sfx,
  ...S.clicks.map(at => ({ at, src: 'audio/sfx/click.wav', gain: -17 })),
  ...S.keys.map(at => ({ at, src: 'audio/sfx/tick.wav', gain: -27, rate: 0.7 })),
];
// beat stops with the Stop button
const beat = cues.find(c => c.src === 'audio/sfx/beat.wav');
beat.dur = T.beatB - T.beatA; beat.fade = 0.15;
const FX_TRIM = -6;
cues.forEach(c => { if (!c.vo) c.gain += FX_TRIM; });

Scene.define({ duration: DUR, build, render, cues });
