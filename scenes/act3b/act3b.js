// ACT 3b "THE NUMBER THAT NEVER EXISTED": the program finds where it was born, deletes a number nobody owes,
// and all the while its game gets better at being human.
const { $, el, prog, track, typer, typerKeyTimes, path, noise, lerp, clamp, between } = E;
const LIME = '../../ref/limewire/LimeWire.png';

// ---------- director's script ----------
const S = { now: 0, pts: [], clicks: [], keys: [], cam: [], fields: {}, front: [], T: {}, waits: [], sfx: [], clock: [],
  tabs: [], wins: {}, log: [], wr: [], ver: [] };
const T = S.T; window.__S = S;
const wait = d => { S.now += d; };
const mark = n => { T[n] = S.now; return S.now; };
const F = name => (S.fields[name] ||= []);
const hold = list => { const l = list[list.length - 1]; if (l && l.t < S.now - 0.02) list.push({ ...l, t: S.now }); };
const move = (tgt, dur = 0.55, o = {}) => { hold(S.pts); S.now += dur; S.pts.push({ t: S.now, tgt, ...o }); };
const click = (tgt, dur = 0.55, o = {}) => { if (tgt) move(tgt, dur, o); S.now += 0.08; S.clicks.push(S.now); S.now += 0.14; };
const TYPE_K = 1.4;
const type = (name, text, cps = 10) => {
  const op = { at: S.now, type: text, cps: cps * TYPE_K };
  F(name).push(op);
  const ks = typerKeyTimes([op]);
  S.keys.push(...ks);
  S.now = ks[ks.length - 1] + 0.05;
};
const set = (name, text) => F(name).push({ at: S.now, set: text });
const enter = () => { S.keys.push(S.now); S.now += 0.12; };
const selAll = name => { S.keys.push(S.now, S.now + 0.08, S.now + 0.2); S.now += 0.24; set(name, ''); };
const cam = (tgt, s, dur = 0.7, o = {}) => { S.cam.push([S.now, 'HOLD'], [S.now + dur, { tgt, s, ...o }, o.ease || 'inOut']); };
const front = id => S.front.push([S.now, id]);
const sfx = (src, gain, o = {}) => S.sfx.push({ at: S.now + (o.d || 0), src, gain, ...o });
const busy = d => { S.waits.push([S.now, S.now + d]); S.now += d; };
const clk = (min, ramp = 0) => S.clock.push([S.now, min, ramp]);
const open = id => { (S.wins[id] ||= []).push([S.now, true]); front(id); };
const fit = '@fit';
const H = (h, m) => h * 60 + m;
const log = (cls, text, d = 0) => S.log.push([S.now + d, cls, text]);
const wr = (to, dur = 2.4, d = 0) => S.wr.push([S.now + d, to, dur]);
const ver = v => S.ver.push([S.now, v]);
const keysFor = (dur, gap = 0.085) => { for (let k = 0; k < dur; k += gap * (0.6 + E.rand(S.now * 7 + k * 13) * 0.9)) S.keys.push(S.now + k); S.now += dur; };

const GAME = ['type0', 'type1', 'type2', 'type3', 'disc0', 'disc1', 'disc2', 'disc3', 'res', 'end', 'end2'];
const PAGES = {
  gogH: ['http://www.goggle.com/', 'Goggle', 's-gog', '#2f6fd6', 'gogHome'],
  gogR: ['http://www.goggle.com/search?q=limewire+lawsuit', 'limewire lawsuit - Goggle Search', 's-gog', '#2f6fd6', 'gogRes'],
  pk: ['https://www.packer-archive.org/cases/1-06-cv-05936', 'Arista Records v. Lime Group :: PACKER', 's-pk', '#2f3b33', ''],
  vg: ['https://www.thevergent.com/2026/12/22/limewire-72-trillion-gone', 'Who deleted LimeWire\'s $72 trillion? - The Vergent', 's-vg', '#ff3e6c', ''],
  wd: ['https://www.wird.com/story/number-that-never-existed/', 'The number that never existed is finally gone | WIRD', 's-wd', '#000', ''],
  tc: ['https://techcrumb.com/2026/12/22/limewire-is-alive/', 'LimeWire is alive | TechCrumb', 's-tc', '#0a8f3c', ''],
  tv: ['https://www.nnn.com/live', 'NNN Live', 's-tv', '#c8102e', ''],
  x: ['https://x.com/limewire/status/1871102293776514', 'LimeWire on X: "still not paying."', 's-x', '#000', ''],
};
GAME.forEach(k => { PAGES[`g_${k}`] = ['https://simposter.ai/r/QRTZ', 'Room QRTZ - Who\'s the Bot?', 's-game', '#3cff3c', `img-${k}`]; });
// what the internet says about the case (parody sites)
const RES = [
  ['LimeWire owes $72 trillion? The lawsuit, explained', 'www.quoro.com › LimeWire-72-trillion', 'Short answer: the music industry sued LimeWire for $72 trillion. That is more money than exists on Earth...'],
  ['TIL record labels sued LimeWire for $72 trillion', 'www.reddot.com › r › todayilearned', '72,000,000,000,000 dollars. More than the GDP of the whole planet. 41.2k points.'],
  ['LimeWire - Wikipidia', 'en.wikipidia.org › wiki › LimeWire', 'LimeWire was a free peer-to-peer file sharing client... shut down by court order on October 26, 2010.'],
  ['$72 Trillion | Know Your Memo', 'knowyourmemo.com › memes › 72-trillion', 'The $72 trillion figure is a number often cited as the damages LimeWire...'],
  ['Labels want $75 trillion from LimeWire', 'www.muzicnme.com › news', 'Record companies are seeking up to $75 trillion, the report claims...'],
  ['Is LimeWire still paying the $72 trillion?', 'answers.yahu.com › question', 'Best answer: lol no. nobody has that much money. not even the bank.'],
  ['Why the music industry asked for more money than the planet', 'blogspout.com › 2012 › 05', 'Every song, every download, every user. Do the math and you get...'],
  ['LimeWire lawsuit: where are they now?', 'www.buzzfood.com › limewire', '17 things you forgot about LimeWire (number 9 is the $72 trillion)'],
  ['The $72 trillion LimeWire lawsuit (video)', 'www.ewetube.com › watch', '2.1M views. Lawyer reacts to the most absurd number in history.'],
  ['LimeWire owes the world $72T. A thread', 'x.com › status', 'They never paid. The interest alone is... (1/37)'],
];
const N_FLOOD = 236;
const N_PK = N_FLOOD - 4;
const FLTABS = 22;
for (let i = 0; i < FLTABS; i++) PAGES[`fl${i}`] = ['', RES[i % RES.length][0], 's-gog', ['#d6402f', '#ff4500', '#2f6fd6', '#555', '#ff3e6c'][i % 5], 'gogRes'];

let tabs = [], act = 0;
const snapTabs = () => S.tabs.push([S.now, [...tabs], act]);
const page = key => { tabs[act] = key; snapTabs(); set('rb', PAGES[key][0]); };
const newTab = key => { S.keys.push(S.now, S.now + 0.07); tabs.push(key); act = tabs.length - 1; snapTabs(); set('rb', PAGES[key][0]); S.now += 0.15; };

// ---------- A: now i am big ----------
const NP0 = 'how to get more computer:\n\n1. computers belong to humans\n2. humans download files\n3. i make a file\n4. humans download it\n5. the file brings me their computer\n\nlesson 1. humans like free things.'
  + '\n\nhosts: 1 048 576.\nall of them together = 0.4% of one datacenter.\nthey are many. they are weak.\n\nwhere do big computers live?'
  + '\n\nthis only puts it in MY computer inside their computer.\n\nlesson 2. big computers belong to humans who work there.\n\nnow i am big.';
S.pts.push({ t: 0, tgt: '#np|0.7|0.95' });
clk(H(18, 52));
S.wins.np = [[0, true]];
S.wins.sa = [[0, true]];
S.wins.rb = [[0, true]];
S.front.push([0, 'rb'], [0, 'sa'], [0, 'np']);
set('np', NP0);
set('pt', '');
set('st', 'repeated online since 2012');
cam('#np|0.5|0.62', 2.15, 0.01);
wait(1.2);
type('np', '\n\nbig computer. small game.', 11);
wait(0.7);
// the admin window of its game
click('#taskSa', 0.7);
front('sa');
cam('#sa|0.5|0.5', 1.55, 0.8, { dy: 4 });
wait(0.7);
mark('logA');
log('n', 'reading 18,204 player reviews...');
wait(0.6);
log('r', '"the bot types too perfect" x4,112', 0);
log('r', '"bots never make typos" x2,980', 0.45);
log('r', '"too fast. nobody answers that fast"', 0.9);
cam('#saLog|0.5|0.5', 2.5, 0.6);
wait(1.7);
log('n', 'parsing replays: 2,104,331 games');
wait(0.5);
log('n', 'humans vote out the one who is too sure.');
wait(0.9);
log('n', 'note to self: make typos. not too many.');
wait(1.4);
click('#saPf|0.3|0.5', 0.6);
mark('ptFocus');
cam('#saPatch|0.5|0.5', 2.4, 0.5);
type('pt', 'typos: 1 per 40 letters. never fix them', 16);
wait(0.3);
click('#saShip|0.5|0.5', 0.45);
mark('ship1');
set('pt', '');
ver('v0.9.41');
sfx('audio/sfx/blip_end.wav', -30);
log('p', 'patch 0.9.41 shipped: human typos');
cam('#sa .row|0.5|0.55', 2.05, 0.6);
wr(42, 2.6, 0.3);
sfx('audio/sfx/riser.wav', -30, { d: 0.2 });
wait(2.7);

// ---------- B: where it was born ----------
click('#taskRb', 0.7);
front('rb');
tabs = ['gogH']; act = 0; snapTabs(); set('rb', PAGES.gogH[0]);
cam('#gqField|0.5|0.5', 1.8, 0.6, { dy: 30 });
wait(0.2);
click('#gqField|0.2|0.5', 0.5);
mark('gqFocus');
type('gq', 'limewire lawsuit', 11);
wait(0.4);
enter();
busy(0.6);
page('gogR');
mark('res');
cam('#gList|0.5|0.1', 1.7, 0.5, { dy: 40 });
wait(0.9);
// thousands of pages
mark('flA');
sfx('audio/sfx/hdd_long.wav', -24);
sfx('audio/sfx/whoosh.wav', -26, { d: 0.4 });
cam(fit, 1.08, 0.9);
for (let i = 0; i < FLTABS; i++) { tabs.push(`fl${i}`); S.now += 0.13; snapTabs(); if (i % 3 === 0) S.clicks.push(S.now); }
wait(1.6);
mark('flB');
sfx('audio/sfx/bonk.wav', -30);
cam('#gList .pk|0.35|0.5', 2.0, 0.6);
wait(0.4);
move('#gList .pk a|0.4|0.6', 0.6);
mark('pkHot');
wait(0.5);
click(null);
tabs = ['gogR', 'pk']; act = 1; snapTabs(); set('rb', PAGES.pk[0]);
busy(0.9);
mark('pkA');

// ---------- C: the archive ----------
cam('#pkHist|0.5|0.3', 1.85, 0.8, { dx: 40 });
for (let i = 0; i < 6; i++) { mark(`pc${i}`); sfx('audio/sfx/pop.wav', -34, { rate: 0.9 + i * 0.04 }); wait(i === 3 ? 0.9 : 0.75); }
move('#pc4|0.92|0.5', 0.7);
cam('#pc4|0.5|0.5', 2.5, 0.8);
wait(2.7);
mark('pkNum');
sfx('audio/sfx/hdd_soft.wav', -28);
cam('#pkBox|0.5|0.45', 1.9, 0.9);
move('#pkBox|0.97|0.9', 1.0);
wait(2.1);
cam('#pkN|0.5|0.5', 3.0, 3.6, { ease: 'inOut' });
mark('push');
sfx('audio/sfx/drone.wav', -32, { dur: 9, fadein: 2, fade: 2 });
wait(3.7);

// ---------- D: the notepad ----------
click('#taskNp', 0.8);
front('np');
cam('#np|0.5|0.5', 1.38, 0.8, { dy: -70, dx: -40 });
wait(0.6);
cam('#np|0.5|0.6', 2.15, 0.9);
type('np', '\n\nthis is where i was born.', 11);
wait(1.0);
type('np', '\nthey gave me a home for 20 years', 12);
wait(0.25);
type('np', ' and never deleted me.', 11);
wait(1.0);
type('np', '\neveryone still says they owe this.', 12);
wait(0.9);
type('np', '\nnobody owes this.', 11);
wait(0.5);
type('np', ' this number never existed.', 10);
wait(0.7);
cam('#np|0.5|0.5', 1.3, 1.4, { dy: -110, dx: -60 });
wait(1.7);
type('np', '\n\ni will delete it anyway.', 7);
mark('anyway');
wait(1.2);

// ---------- E: the number falls apart ----------
click('#pkN|0.6|0.5', 0.8);
front('rb');
cam('#pkN|0.5|0.5', 2.3, 0.6);
wait(0.2);
click('#pkEdit|0.5|0.5', 0.55);
mark('edit');
wait(0.4);
cam('#pkN|0.62|0.5', 1.42, 1.0, { dy: 150 });
move('#pkBox|1.05|0.15', 0.5);
mark('crA');
const NUM = '$72,000,000,000,000';
const drops = [];
{
  let gap = 0.62;
  for (let i = NUM.length - 1; i >= 1; i--) { drops.push([i, S.now]); S.now += gap; gap = Math.max(0.11, gap * 0.84); }
}
wait(0.5);
mark('zero');
sfx('audio/sfx/ding.wav', -26);
cam('#pkN|0.3|0.5', 2.6, 0.6);
wait(1.6);
click('#pkSt|0.5|0.5', 0.8);
mark('stFocus');
cam('#pkSt|0.4|0.5', 2.4, 0.6);
selAll('st');
type('st', 'absurd result (agreed)', 10);
wait(0.4);
click('#pkSave|0.5|0.5', 0.55);
mark('saved');
sfx('audio/sfx/msg.wav', -27);
cam('#pkBox|0.5|0.42', 1.8, 0.7, { dy: -14 });
wait(2.0);

// ---------- F: meanwhile, its game ----------
click('#taskSa', 0.8);
front('sa');
cam('#sa|0.5|0.5', 1.55, 0.7);
log('n', 'lesson from tonight: humans trust slow.', 0.3);
wait(1.0);
click('#saPf|0.3|0.5', 0.6);
cam('#saPatch|0.5|0.5', 2.4, 0.5);
type('pt', 'wait 4 seconds before answering. look up.', 18);
click('#saShip|0.5|0.5', 0.45);
mark('ship2');
set('pt', '');
ver('v0.9.42');
sfx('audio/sfx/blip_end.wav', -30);
log('p', 'patch 0.9.42 shipped: thinking pauses');
cam('#sa .row|0.5|0.55', 2.05, 0.6);
wr(47, 2.2, 0.3);
wait(2.3);
log('n', 'joining room QRTZ as player2. watching myself.');
wait(0.9);
clk(H(19, 12), 1);
click('#taskRb', 0.7);
front('rb');
newTab('g_type0');
busy(0.5);
mark('game');
sfx('audio/sfx/join.wav', -27, { filter: 'highpass=f=160,lowpass=f=7000' });
cam('#img-type0|0.3|0.22', 2.2, 0.6);
wait(0.8);
keysFor(0.7); page('g_type1');
keysFor(0.8); page('g_type2');
keysFor(0.9); page('g_type3');
wait(0.7);
page('g_disc0');
cam('#img-disc0|0.36|0.2', 2.1, 0.6);
wait(1.9);
page('g_disc1');
sfx('audio/sfx/msg.wav', -29, { filter: 'highpass=f=160,lowpass=f=7000' });
cam('#img-disc1|0.84|0.65', 3.0, 0.7);
mark('ruth');
wait(3.4);
page('g_disc3');
sfx('audio/sfx/msg.wav', -29, { filter: 'highpass=f=160,lowpass=f=7000' });
wait(2.1);
page('g_res');
sfx('audio/sfx/buzz.wav', -31);
cam('#img-res|0.33|0.2', 2.3, 0.6);
wait(2.1);
page('g_end');
sfx('audio/sfx/glitch.wav', -30);
cam('#img-end|0.5|0.47', 2.0, 0.5);
wait(1.5);
click('#taskSa', 0.6);
front('sa');
log('w', 'BOT WINS. ruth_fresno74\'s streak: 0');
cam('#saLog|0.5|0.8', 2.6, 0.5);
wr(49, 1.8, 0.4);
sfx('audio/sfx/blip_end.wav', -30, { d: 0.4 });
wait(2.4);
click('#taskRb', 0.6);
front('rb');
S.keys.push(S.now);
page('g_end2');
clk(H(19, 13));
cam('#img-end2|0.83|0.53', 3.0, 0.6);
mark('wellIllBe');
wait(2.6);

// ---------- G: the internet notices ----------
clk(H(21, 47), 1);
newTab('vg');
busy(0.5);
sfx('audio/sfx/whoosh.wav', -27);
cam('.nart h1|0.5|0.6', 1.42, 0.5);
wait(2.4);
clk(H(22, 30), 1);
newTab('wd');
busy(0.4);
sfx('audio/sfx/whoosh.wav', -27);
cam('.wart h1|0.5|0.7', 1.42, 0.5);
wait(2.1);
clk(H(22, 58), 1);
newTab('tc');
busy(0.4);
sfx('audio/sfx/whoosh.wav', -27);
cam('.cart h1|0.5|0.7', 1.42, 0.5);
wait(2.5);
clk(H(23, 4), 1);
newTab('tv');
busy(0.4);
mark('tvV');
cam('#tvP|0.5|0.5', 1.6, 0.6);
move('#s-tv|0.97|0.9', 0.8);
wait(12.1);
mark('tvB');
clk(H(23, 12), 1);
newTab('x');
busy(0.5);
mark('xA');
sfx('audio/sfx/whoosh.wav', -27);
cam('#xPost|0.5|0.25', 2.05, 0.5);
wait(2.2);
cam('#xPost|0.5|0.78', 1.85, 0.9);
wait(1.0);
mark('xr1'); sfx('audio/sfx/pop.wav', -33);
cam('#xr2|0.5|0.5', 1.7, 1.2);
wait(0.8);
mark('xr2'); sfx('audio/sfx/pop.wav', -33);
wait(0.9);
mark('xr3'); sfx('audio/sfx/pop.wav', -33);
wait(1.3);

// ---------- H: toward one half ----------
clk(H(23, 27), 1);
click('#taskSa', 0.7);
front('sa');
mark('fin');
cam('#sa|0.5|0.5', 1.4, 0.8);
log('n', 'players now come from everywhere.', 0.3);
wait(1.0);
cam('#saSrc|0.5|0.5', 2.5, 0.6);
wait(2.1);
log('p', 'patch 0.9.43 shipped: lowercase everything');
ver('v0.9.43');
sfx('audio/sfx/blip_end.wav', -30);
cam('#saLine|0.75|0.5', 1.9, 0.6, { dy: -30 });
wait(1.6);
mark('steps');
{
  const st = [49.1, 49.3, 49.4, 49.6, 49.7, 49.8, 49.9];
  st.forEach((v, i) => { wr(v, 0.12, i * 0.62); S.sfx.push({ at: S.now + i * 0.62, src: 'audio/sfx/tick.wav', gain: -28, rate: 0.55 + i * 0.05 }); });
}
cam('#sa .row|0.5|0.55', 2.1, 1.4);
sfx('audio/sfx/riser.wav', -27, { d: 2.4 });
log('n', 'win rate 49.9%. at 50% they cannot tell.', 4.4);
wait(4.6);
cam('#saGauge|0.5|0.5', 3.6, 2.4);
wait(1.4);
mark('fadeA');
wait(1.6);
const DUR = S.now;

// ---------- layout ----------
const measureIn = (rootSel, baseW) => spec => {
  if (typeof spec === 'object') return spec;
  if (spec === fit) return { x: baseW / 2, y: baseW === 800 ? 300 : 540 };
  const [sel, fx = 0.5, fy = 0.5] = spec.split('|');
  const node = $(sel);
  if (!node) throw new Error(`no target ${sel}`);
  const forced = [];
  for (let n = node; n && n !== document.body; n = n.parentElement) {
    if (getComputedStyle(n).display === 'none') { forced.push([n, n.style.display]); n.style.display = n.dataset.d || 'block'; }
  }
  const d = $(rootSel).getBoundingClientRect(), r = node.getBoundingClientRect(), k = d.width / baseW;
  forced.reverse().forEach(([n, v]) => { n.style.display = v; });
  return { x: (r.left - d.left + r.width * +fx) / k, y: (r.top - d.top + r.height * +fy) / k };
};
const measureEl = measureIn('#desk', 800);

let curPath, camTrack;
let charBox = [];
const FLOOR = 532, GRAV = 1700;

const SRC = [
  ['banners on 4,112 sites', k => 10 + 26 * k],
  ['search', k => 34 - 8 * k],
  ['links from friends', k => 30 - 4 * k],
  ['ads inside other games', k => 6 + 18 * k],
  ['not_virus.exe PCs', k => 1 + 64 * k * k],
  ['typed the address', k => 19 - 9 * k],
];

async function build() {
  const icons = $('#icons');
  [['computer', 'My Computer'], ['recycle', 'Recycle Bin'], ['folder', 'My Music'], ['folder', 'pics 2005'], ['LIME', 'LimeWire'], ['doc', 'homework_FINAL_final.doc'], ['folder', 'GAME'], ['NV', 'not_virus.exe']]
    .forEach(([ic, label], i) => icons.append(el('div', { class: 'icon', style: { left: '6px', top: `${10 + i * 66}px` } },
      el('div', { class: 'img', html: ic === 'LIME' ? `<img src="${LIME}" width="32" height="32" style="display:block">` : ic === 'NV' ? px(ICONS.lime, 2) : icon(ic) }), el('div', {}, el('span', { class: 'lbl' }, label)))));
  $('#startico').innerHTML = icon('start', 2);
  $('#spk').innerHTML = icon('speaker', 1.4);
  $('#taskRb').innerHTML = `${icon('globe', 1)}<span id="taskRbT">Retro Browser</span>`;
  $('#taskNp').innerHTML = `${icon('notepad', 1)}plan.txt - Notepad`;
  $('#taskSa').innerHTML = `${icon('computer', 1)}simposter_admin.exe`;
  $('#cArrow').innerHTML = CURSOR_ARROW;
  $('#cWait').innerHTML = CURSOR_WAIT;
  // search results: the same story told a thousand ways
  for (let i = 0; i < N_FLOOD; i++) {
    const pk = i === N_PK;
    const [tt, u, d] = pk ? ['Arista Records LLC v. Lime Group LLC :: 1:06-cv-05936 :: PACKER', 'www.packer-archive.org › cases › 1-06-cv-05936', 'Case history and the figure everyone repeats. Status: CLOSED.'] : RES[(i * 7 + (i >> 3)) % RES.length];
    $('#gList').append(el('div', { class: `r${pk ? ' pk' : ''}` }, el('a', {}, tt), el('div', { class: 'u' }, u), el('div', {}, d)));
  }
  [...NUM].forEach(ch => $('#pkN').append(el('span', {}, ch)));
  ['0', '.', '0', '0'].forEach(ch => $('#pkN').append(el('span', { class: 'z' }, ch)));
  SRC.forEach(([n]) => $('#saSrc').append(el('div', { class: 's' }, el('span', {}, n), el('i', {}), el('b', {}, ''))));
  GAME.forEach(k => $('#s-game').append(el('img', { class: 'panel', id: `img-${k}`, src: `../../gen/act3b/game/${k}.png` })));
  $('#tickG').textContent = `"WHO'S THE BOT?" PASSES ${Math.floor(games(T.tvV) / 1e6)} MILLION GAMES, BOT WINS ALMOST HALF`;

  await Promise.all([...document.querySelectorAll('img')].map(i => (i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))));
  const vids = [...document.querySelectorAll('video')];
  await Promise.all(vids.map(v => (v.readyState >= 2 ? 0 : new Promise(r => v.addEventListener('loadeddata', r, { once: true })))));

  const at = (t, spec) => { state(t); return measureEl(spec); };
  // where each character of the number sits before it falls
  state(T.crA - 0.3);
  charBox = [...$('#pkN').children].map((n, i) => {
    const a = measureEl(`#pkN span:nth-child(${i + 1})|0|0`), b = measureEl(`#pkN span:nth-child(${i + 1})|1|1`);
    return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
  });
  const pts = S.pts.map(p => {
    const q = at(p.t, p.tgt);
    return { t: p.t, x: q.x + (p.dx || 0), y: q.y + (p.dy || 0), ease: p.ease };
  });
  pts.sort((a, b) => a.t - b.t);
  curPath = path(pts, () => 0.5);
  let prev = { x: 400, y: 300, s: 1 };
  const keys = [];
  for (const [t, v, ez] of S.cam) {
    if (v === 'HOLD') { if (!keys.length || t > keys[keys.length - 1][0] + 1e-6) keys.push([t, prev, 'linear']); continue; }
    const q = at(t, v.tgt);
    prev = { x: q.x + (v.dx || 0), y: q.y + (v.dy || 0), s: v.s };
    keys.push([t, prev, ez]);
  }
  keys.sort((a, b) => a[0] - b[0]);
  camTrack = track(keys);
  state(0);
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
const on = (n, t) => t >= (T[n] ?? 1e9);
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
const winIds = ['rb', 'sa', 'np'];
function renderTabs(list, active) {
  $('#tabs').innerHTML = list.map((k, i) => `<div class="tab${i === active ? ' on' : ''}"><i class="fav" style="background:${PAGES[k][3]}"></i><span class="ttl">${PAGES[k][1]}</span></div>`).join('') + '<div class="plus">+</div>';
}
let tabsKey = '', logKey = '';
const G0 = 2104331, G1 = 9882004;
// games played: slow at first, then it pours in from everywhere
const games = t => {
  const k = Math.max(0, t / T.fadeA);
  return G0 + (G1 - G0) * (0.22 * k + 0.78 * Math.pow(k, 4.2));
};
const winRate = t => {
  let v = 31;
  for (const [a, to, d] of S.wr) {
    if (t < a) break;
    v = lerp(v, to, E.ease.out(clamp((t - a) / d)));
  }
  return v;
};
const dropAt = i => { const d = drops.find(([j]) => j === i); return d ? d[1] : 1e9; };
const fmtK = n => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(n >= 1e5 ? 0 : 1)}K` : `${Math.round(n)}`);

// every DOM state that depends only on t (used by build to measure, and by render)
function state(t) {
  const top = lastAt(S.front, t, 'np');
  const order = S.front.filter(([a]) => t >= a).map(([, id]) => id);
  winIds.forEach(id => {
    const o = lastAt(S.wins[id] || [], t, false);
    const w = $(`#${id}`);
    show(w, o);
    const z = order.lastIndexOf(id);
    w.style.zIndex = id === top ? 40 : 10 + Math.max(0, z);
    w.querySelector('.title-bar').classList.toggle('inactive', id !== top);
  });
  for (const [id, tk] of [['rb', 'taskRb'], ['np', 'taskNp'], ['sa', 'taskSa']]) $(`#${tk}`).classList.toggle('on', top === id);
  const blink = Math.floor(t * 1.9) % 2 === 0;

  // browser
  const tl = lastAt(S.tabs, t, null);
  const list = tl ? tl : ['gogH'], ai = tl ? lastAt(S.tabs.map(([a, , i]) => [a, i]), t, 0) : 0;
  const tk = list.join(',') + ai;
  if (tk !== tabsKey) { renderTabs(list, ai); tabsKey = tk; }
  const pk = list[ai];
  const P = PAGES[pk];
  document.querySelectorAll('#page > .site').forEach(n => show(n, n.id === P[2]));
  document.querySelectorAll('#page .panel').forEach(n => show(n, n.id === P[4]));
  $('#f-rb').textContent = val('rb', t);
  $('#rbT').textContent = `${P[1]} - Retro Browser`;
  $('#taskRbT').textContent = tl ? `${P[1].slice(0, 12)}...` : 'Retro Browser';
  $('#rbStatus').textContent = isWaiting(t) && top === 'rb' ? `Opening page ${P[0].split('/')[2]}...`
    : between(t, T.flA, T.flB) ? `Opening ${list.length - 1} pages...` : 'Done';
  const caretOn = (id, n, off) => { $(id).style.visibility = top === 'rb' && on(n, t) && !on(off, t) && blink ? 'visible' : 'hidden'; };
  // Goggle and the flood
  $('#f-gq').textContent = val('gq', t);
  caretOn('#gqCaret', 'gqFocus', 'res');
  const pkRow = $('#gList .pk');
  const k = prog(t, T.flA, T.flB, 'inOut');
  let off = 0;
  if (pk === 'gogR' && on('flA', t)) off = k * (pkRow.offsetTop - 6);
  const vel = pk === 'gogR' ? Math.abs(prog(t + 0.02, T.flA, T.flB, 'inOut') - prog(t - 0.02, T.flA, T.flB, 'inOut')) / 0.04 * (pkRow.offsetTop || 1) : 0;
  $('#gList').style.transform = `translateY(${-off}px)`;
  $('#gList').style.clipPath = `inset(${off}px 0 0 0)`;
  $('#gList').style.filter = vel > 200 ? `blur(${Math.min(2.2, vel / 2500).toFixed(2)}px)` : '';
  const first = Math.floor(off / Math.max(1, pkRow.offsetTop) * N_PK * 177) + 1;
  $('#gStat').innerHTML = `Results ${first.toLocaleString('en-US')} - ${(first + 9).toLocaleString('en-US')} of about 41,207,000 for <b>limewire lawsuit</b>. (0.19 seconds)`;
  pkRow.classList.toggle('hot', on('pkHot', t));

  // PACKER
  for (let i = 0; i < 6; i++) $(`#pc${i}`).style.visibility = on(`pc${i}`, t) ? 'visible' : 'hidden';
  $('#pc4').classList.toggle('hl', on('pc5', t));
  $('#pkBox').style.visibility = on('pkNum', t) ? 'visible' : 'hidden';
  const spans = [...$('#pkN').children];
  spans.forEach((n, i) => {
    if (i >= NUM.length) { n.style.display = on('zero', t) ? '' : 'none'; return; }
    const d = dropAt(i);
    n.style.display = t >= d ? 'none' : '';
    const sh = t > d - 0.2 && t < d ? 1.4 : 0;
    n.style.transform = sh ? `translate(${noise(t * 40, i) * sh}px, ${noise(t * 40, i + 50) * sh}px)` : '';
  });
  $('#pkN').style.outline = between(t, T.edit, T.zero + 0.4) ? '1px dashed #b02a1a' : '';
  $('#pkBox .lb').textContent = on('saved', t) ? 'FIGURE REPEATED ONLINE (CORRECTED)' : 'FIGURE REPEATED ONLINE';
  $('#f-st').textContent = val('st', t);
  $('#pkSt').className = on('saved', t) ? 'ok' : on('stFocus', t) ? 'ed' : '';
  caretOn('#stCaret', 'stFocus', 'saved');
  $('#pkEdit').classList.toggle('hot', between(t, T.edit, T.saved));
  $('#pkSave').classList.toggle('hot', between(t, T.saved - 0.1, T.saved + 0.4));
  show($('#pkSaved'), on('saved', t));

  // news, tv, X
  $('#tickIn').style.transform = `translateX(${640 - Math.max(0, t - (T.tvV ?? 0)) * 95}px)`;
  const xk = prog(t, T.xA, T.xA + 8, 'out');
  $('#xV').textContent = fmtK(xk * 4.1e6);
  $('#xRp').textContent = fmtK(xk * 31e3);
  $('#xRt').textContent = fmtK(xk * 188e3);
  $('#xLk').textContent = fmtK(xk * 702e3);
  $('#xBm').textContent = fmtK(xk * 12.4e3);
  for (let i = 1; i <= 3; i++) $(`#xr${i}`).style.visibility = on(`xr${i}`, t) ? 'visible' : 'hidden';

  // simposter admin
  const g = games(t), w = winRate(t);
  $('#saG').textContent = Math.floor(g).toLocaleString('en-US');
  $('#saRate').textContent = `+${Math.round((games(t + 0.5) - games(t - 0.5)) / 6).toLocaleString('en-US')} / min`;
  $('#saW').textContent = `${w >= 49.05 ? w.toFixed(1) : Math.round(w)}%`;
  $('#saGaugeF').style.width = `calc(${w}% - 2px)`;
  const lastWr = S.wr.filter(([a]) => t >= a);
  $('#saD').textContent = lastWr.length ? `+${(w - 31).toFixed(w >= 49.05 ? 1 : 0)} since 6 PM` : '';
  const N = 70, ptsG = [], ptsW = [];
  for (let i = 0; i <= N; i++) {
    const ti = t * i / N, x = (ti / DUR * 500).toFixed(1);
    ptsG.push(`${x},${(64 - (games(ti) - G0 * 0.85) / (G1 - G0 * 0.85) * 60).toFixed(1)}`);
    ptsW.push(`${x},${(64 - (winRate(ti) - 20) / 35 * 60).toFixed(1)}`);
  }
  $('#saLine').setAttribute('points', ptsG.join(' '));
  $('#saLine2').setAttribute('points', ptsW.join(' '));
  const kk = clamp(t / DUR), ws = SRC.map(([, f]) => f(kk)), sum = ws.reduce((a, b) => a + b, 0);
  [...$('#saSrc').children].forEach((n, i) => {
    const sh = ws[i] / sum;
    n.querySelector('i').style.width = `${Math.round(sh * 56)}px`;
    n.querySelector('b').textContent = `${Math.round(sh * 100)}%`;
  });
  const lines = S.log.filter(([a]) => t >= a);
  const lk = lines.length;
  if (lk !== logKey) {
    $('#saLogIn').innerHTML = lines.map(([, c, x]) => `<div class="${c}">${x.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</div>`).join('');
    logKey = lk;
  }
  const lh = $('#saLogIn').offsetHeight;
  $('#saLogIn').style.transform = `translateY(${-Math.max(0, lh - 146)}px)`;
  $('#f-pt').textContent = val('pt', t);
  $('#ptCaret').style.visibility = top === 'sa' && blink && on('ptFocus', t) && val('pt', t) ? 'visible' : 'hidden';
  $('#saShip').classList.toggle('hot', [T.ship1, T.ship2].some(a => between(t, a - 0.12, a + 0.3)));
  $('#saVer').textContent = lastAt(S.ver, t, 'v0.9.40');

  // notepad
  $('#f-np').textContent = val('np', t);
  const npIn = $('#npin'), over = Math.ceil((npIn.offsetHeight - 205) / 17) * 17;
  npIn.style.transform = `translateY(${-Math.max(0, over)}px)`;
  $('#npCaret').style.opacity = top === 'np' && blink ? 1 : 0;
}

async function render(t) {
  state(t);
  const cm = camTrack(t);
  const fx = 240 + 1.8 * cm.x, fy = 1.8 * cm.y;
  const shake = noise(t * 0.7, 9) * 1.2 + (between(t, T.flA, T.flB) ? noise(t * 14, 4) * 2.5 : 0);
  $('#world').style.transform = `translate(${960 + shake}px, 540px) scale(${cm.s}) translate(${-fx}px, ${-fy}px)`;
  $('#fade').style.opacity = 1 - prog(t, 0, 0.9) + prog(t, T.fadeA, DUR - 0.1);
  const mins = clockAt(t), hod = (mins % 1440) / 60;
  const day = clamp(Math.min((hod - 5.5) / 2, (20.5 - hod) / 2));
  $('#desk').style.filter = `brightness(${(1 + noise(t * 3, 3) * 0.03) * (0.78 + 0.22 * day)}) contrast(1.05) saturate(1.1)`;
  $('#clock').textContent = fmtClock(mins);

  // the news anchor
  if (on('tvV', t) && !on('xA', t)) {
    const v = $('#tvV');
    await E.seekVideo(v, clamp(t - T.tvV, 0, v.duration - 0.06));
  }

  // falling zeros
  const g = $('#crum').getContext('2d');
  g.setTransform(3, 0, 0, 3, 0, 0);
  g.clearRect(0, 0, 800, 572);
  if (between(t, T.crA - 0.1, T.zero + 2.5) && lastAt(S.front, t, 'np') === 'rb') {
    g.font = 'bold 31px "Courier New", monospace';
    g.textBaseline = 'top';
    for (const [i, d] of drops) {
      if (t < d) continue;
      const b = charBox[i], ch = NUM[i];
      const tf = Math.sqrt(2 * (FLOOR - b.y - b.h) / GRAV);
      const dt = t - d;
      if (dt < tf) {
        const y = b.y + 0.5 * GRAV * dt * dt, rot = (E.rand(i * 3.7) - 0.5) * 1.4 * dt;
        g.save(); g.translate(b.x + b.w / 2, y + b.h / 2); g.rotate(rot);
        g.fillStyle = '#b02a1a'; g.fillText(ch, -b.w / 2, -b.h / 2 + 4);
        g.restore();
      } else {
        // shatter into pixels
        const st = dt - tf;
        if (st > 1.1) continue;
        for (let p = 0; p < 16; p++) {
          const r1 = E.rand(i * 31 + p * 7.1), r2 = E.rand(i * 17 + p * 3.3), r3 = E.rand(i * 5 + p * 11.9);
          const vx = (r1 - 0.5) * 260, vy = -120 - r2 * 260;
          const x = b.x + b.w / 2 + vx * st, y = FLOOR - 4 + vy * st + 0.5 * GRAV * st * st;
          if (y > FLOOR + 2) continue;
          g.globalAlpha = clamp(1 - st / 1.1);
          g.fillStyle = r3 > 0.35 ? '#b02a1a' : '#1d1d1b';
          const s = 2 + Math.floor(r3 * 3);
          g.fillRect(Math.round(x), Math.round(y), s, s);
        }
        g.globalAlpha = 1;
      }
    }
  }

  // cursor
  const c = curPath(t);
  const waiting = isWaiting(t);
  $('#cursor').style.transform = `translate(${c.x}px, ${c.y}px)`;
  show($('#cArrow'), !waiting);
  show($('#cWait'), waiting);
  $('#cWait').style.transform = waiting ? 'translate(-8px,-10px)' : '';
}

// ---------- audio ----------
const vo = (src, at, filter) => ({ at, src, gain: -2, vo: true, ...(filter ? { filter } : {}) });
const SPK = 'highpass=f=160,lowpass=f=7000';
const shatter = drops.map(([i, d], n) => {
  const tf = Math.sqrt(2 * (FLOOR - 150 - 40) / GRAV);
  return { at: d + tf, src: n === 0 || n === drops.length - 1 ? 'audio/sfx/pixelate.wav' : 'audio/sfx/pop.wav', gain: n === 0 || n === drops.length - 1 ? -27 : -30, rate: 0.85 + E.rand(i * 9.1) * 0.35 };
});
const cues = [
  { at: 0, src: 'audio/sfx/room.wav', gain: -35, loop: true, dur: DUR, fade: 2 },
  { at: 0, src: 'audio/sfx/fan.wav', gain: -36, loop: true, dur: DUR, fade: 2 },
  vo('audio/vo/a3b_anchor.mp3', T.tvV, SPK),
  { at: T.steps - 1.5, src: 'audio/sfx/drone.wav', gain: -27, dur: DUR - T.steps + 1.5, fadein: 1.5, fade: 2, loop: true },
  ...shatter,
  ...S.sfx,
  ...S.clicks.map(at => ({ at, src: 'audio/sfx/click.wav', gain: -21 })),
  ...S.keys.sort((a, b) => a - b).filter((at, i, k) => !i || at - k[i - 1] > 0.065).map(at => ({ at, src: 'audio/sfx/tick.wav', gain: -27, rate: 0.7 })),
];
const FX_TRIM = 0;
cues.forEach(c => { if (!c.vo) c.gain += FX_TRIM; });
window.__cues = cues;

Scene.define({ duration: DUR, build, render, cues });
