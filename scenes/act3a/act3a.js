// ACT 3a "NOT_VIRUS.EXE": the program needs more computer, so it makes a file humans will download.
// limewire.com frames are real screenshots of our upload flow (tools/upload_shots.mjs, gen/act3a/patch_up.py).
const { $, el, prog, track, typer, typerKeyTimes, path, noise, lerp, clamp, between } = E;
const LIME = '../../ref/limewire/LimeWire.png';
const LINK = 'limewire.com/d/b6ptX#a9WGFuhMsp';

// ---------- director's script ----------
const S = { now: 0, pts: [], clicks: [], keys: [], cam: [], fields: {}, front: [], T: {}, waits: [], sfx: [], clock: [],
  tabs: [], wins: {}, ren: [], lwc: [], flsc: [], lpts: [], lcam: [], kpts: [], glitch: [], dots: [] };
const T = S.T; window.__S = S;
const wait = d => { S.now += d; };
const mark = n => { T[n] = S.now; return S.now; };
const F = name => (S.fields[name] ||= []);
const hold = list => { const l = list[list.length - 1]; if (l && l.t < S.now - 0.02) list.push({ ...l, t: S.now }); };
const move = (tgt, dur = 0.55, o = {}) => { hold(S.pts); S.now += dur; S.pts.push({ t: S.now, tgt, ...o }); };
const click = (tgt, dur = 0.55, o = {}) => { if (tgt) move(tgt, dur, o); S.now += 0.08; S.clicks.push(S.now); S.now += 0.14; };
const dbl = (tgt, dur = 0.55) => { move(tgt, dur); S.now += 0.08; S.clicks.push(S.now, S.now + 0.13); S.now += 0.3; };
const TYPE_K = 1.4;
const type = (name, text, cps = 10) => {
  const op = { at: S.now, type: text, cps: cps * TYPE_K };
  F(name).push(op);
  const ks = typerKeyTimes([op]);
  S.keys.push(...ks);
  S.now = ks[ks.length - 1] + 0.05;
};
const set = (name, text) => F(name).push({ at: S.now, set: text });
const paste = (name, full) => { S.keys.push(S.now, S.now + 0.09); S.now += 0.12; set(name, full); S.now += 0.1; };
const enter = () => { S.keys.push(S.now); S.now += 0.12; };
const cam = (tgt, s, dur = 0.7, o = {}) => { S.cam.push([S.now, 'HOLD'], [S.now + dur, { tgt, s, ...o }, o.ease || 'inOut']); };
const front = id => S.front.push([S.now, id]);
const sfx = (src, gain, o = {}) => S.sfx.push({ at: S.now + (o.d || 0), src, gain, ...o });
const busy = d => { S.waits.push([S.now, S.now + d]); S.now += d; };
const clk = (min, ramp = 0) => S.clock.push([S.now, min, ramp]);
const open = id => { (S.wins[id] ||= []).push([S.now, true]); front(id); };
const close = id => (S.wins[id] ||= []).push([S.now, false]);
const fit = '@fit';
const H = (h, m, day = 0) => day * 1440 + h * 60 + m;
const LW = (x, y) => `#lw|${x / 2560}|${y / 1568}`;

const PAGES = {
  blank: ['', 'New Tab', 's-blank', '#ccc'],
  u0: ['https://limewire.com/', 'LimeWire', 's-lw', '#5bbf21'],
  u2: ['https://limewire.com/', 'Uploading... LimeWire', 's-lw', '#5bbf21'],
  done: ['https://limewire.com/', 'not_virus.exe - LimeWire', 's-lw', '#5bbf21'],
  share: ['https://limewire.com/', 'not_virus.exe - LimeWire', 's-lw', '#5bbf21'],
  copied: ['https://limewire.com/', 'not_virus.exe - LimeWire', 's-lw', '#5bbf21'],
  rd1: ['https://readit.com/r/FreeSoftware/submit', 'Submit to r/FreeSoftware', 's-rd1', '#ff5a00'],
  rd2: ['https://readit.com/r/techsupport/comments/1h8x2k/my_pc_is_super_slow', 'my pc is super slow, is th...', 's-rd2', '#ff5a00'],
  ds: ['https://disbored.com/channels/pc-builders/general', '#general | pc builders', 's-ds', '#5865f2'],
  ga: ['https://ads.goggle.com/campaigns/new', 'New campaign - Goggle Ads', 's-ga', '#1a73e8'],
  vt: ['https://viewtube.com/watch?v=n0tV1ru5', 'FREE LIME NOT VIRUS 2026 (W...', 's-vt', '#ff5a1f'],
  tt1: ['https://toktik.com/@user98/video/7311', 'free lime not virus | TokTik', 's-tt', '#fe2c55'],
  x: ['https://x.com/limewire', 'LimeWire on X', 's-x', '#000'],
  lb: ['https://livebox.tv/kevplays', 'kevplays - LIVEBOX', 's-lb', '#c6ff3c'],
  tt2: ['https://toktik.com/@kevplays/video/7314', 'it farted at me | TokTik', 's-tt', '#fe2c55'],
  xq: ['https://x.com/lore_desk', 'internet historian of nothing', 's-xq', '#000'],
  nw: ['https://www.thevergent.com/2026/12/19/limewire-not-virus', 'Someone replied to LimeWire...', 's-nw', '#ff3e6c'],
  tg: ['https://web.telegran.org/#free_software_daily', 'Free Software Daily', 's-tg', '#2aabee'],
  ab: ['https://adbarn.net/campaigns/free-lime', 'FREE LIME - AdBarn', 's-ab', '#7a4b1e'],
  tt3: ['https://toktik.com/@sofi.stacks/video/7320', 'library pcs have the fart vi...', 's-tt', '#fe2c55'],
};
// browser tabs: every change records the whole strip
let tabs = [], act = 0;
const snapTabs = () => S.tabs.push([S.now, [...tabs], act]);
const page = key => { tabs[act] = key; snapTabs(); set('rb', PAGES[key][0]); };
const newTab = key => { S.keys.push(S.now, S.now + 0.07); tabs.push(key); act = tabs.length - 1; snapTabs(); set('rb', PAGES[key][0]); S.now += 0.15; };
const TAB = i => `#tabs>.tab:nth-child(${i + 1})|0.5|0.5`;
const goTab = (i, dur = 0.5) => { click(TAB(i), dur); act = i; snapTabs(); set('rb', PAGES[tabs[i]][0]); };
const flag = n => mark(n);
// one tab, one address bar: the program types where it wants to go
const nav = (key, typed) => {
  cam(fit, 1, 0.35);
  click('#rbAddr|0.25|0.5', 0.45);
  set('rb', '');
  type('rb', typed, 18);
  enter();
  sfx('audio/sfx/hdd_soft.wav', -26, { dur: 0.8, fade: 0.2 });
  busy(0.45);
  page(key);
  wait(0.2);
};
const SPK = 'highpass=f=160,lowpass=f=7000';

// ---------- A: the plan ----------
S.pts.push({ t: 0, tgt: '#nptext|0.6|0.6' });
clk(H(6, 7));
S.wins.np = [[0, true]];
front('np');
set('np', '');
cam('#np|0.5|0.42', 2.3, 0.01);
wait(1.3);
type('np', 'how to get more computer:', 11);
wait(0.7);
type('np', '\n\n1. computers belong to humans', 14);
wait(0.35);
type('np', '\n2. humans download files', 14);
wait(0.35);
type('np', '\n3. i make a file', 14);
wait(0.3);
type('np', '\n4. humans download it', 14);
wait(0.9);
type('np', '\n5. the file brings me their computer', 13);
clk(H(6, 9), 1);
wait(1.1);
// the file builds itself on the desktop, pixel by pixel
mark('nvA');
cam('#nvIcon|0.5|0.4', 3.2, 0.8);
move('#nvIcon|0.5|1.6', 0.6);
sfx('audio/sfx/hdd_soft.wav', -24, { d: 0.1 });
wait(1.8);
mark('nvB');
sfx('audio/sfx/pop.wav', -22);
wait(1.0);
// a name a human would trust. then second thoughts
click('#nvIcon|0.5|0.3', 0.5);
mark('nvSel');
wait(0.5);
S.keys.push(S.now); // F2
mark('renA');
S.ren.push([S.now, 'all']);
wait(0.9);
// caret home, shift-select "definitely_"
S.keys.push(S.now);
S.ren.push([S.now, 'home']);
wait(0.35);
for (let i = 0; i < 11; i++) { S.keys.push(S.now + i * 0.05); S.ren.push([S.now + i * 0.05, `sel${i + 1}`]); }
wait(0.55 + 0.6);
S.keys.push(S.now);
S.ren.push([S.now, 'del']);
wait(0.7);
enter();
S.ren.push([S.now, null]);
mark('renB');
wait(0.6);
// right-click, Properties
move('#nvIcon|0.5|0.3', 0.25);
S.now += 0.08; S.clicks.push(S.now); S.now += 0.1;
mark('ctxA');
cam('#nvIcon|1.2|0.1', 2.6, 0.5);
wait(0.4);
move('#ctxProps|0.4|0.5', 0.5);
mark('ctxHot');
S.now += 0.08; S.clicks.push(S.now); S.now += 0.14;
mark('ctxB');
open('props');
cam('#props|0.5|0.45', 2.3, 0.5);
wait(0.7);
click('#pVer|0.5|0.5', 0.45);
mark('pVer');
cam('#pVerL|0.5|0.45', 3.0, 0.6);
move('#pVerL|0.75|0.3', 0.6);
wait(2.4);
click('#pOk|0.5|0.5', 0.6);
close('props');
cam(fit, 1, 0.6);

// ---------- B: upload to limewire.com (held long enough to read) ----------
click('#taskRb|0.5|0.5', 0.6);
open('rb');
tabs = ['blank']; act = 0; snapTabs(); set('rb', '');
wait(0.3);
click('#rbAddr|0.3|0.5', 0.5);
type('rb', 'limewire.com', 13); enter();
sfx('audio/sfx/hdd_soft.wav', -24);
busy(0.6);
page('u0');
clk(H(6, 11));
cam('#page|0.5|0.5', 1.12, 0.6);
move(LW(1280, 950), 1.6);
wait(1.4);
cam(LW(1280, 900), 1.6, 0.6);
click(LW(1280, 950), 0.4);
open('opn');
cam('#opn|0.5|0.5', 2.2, 0.5);
wait(0.3);
click('#opnNv|0.5|0.5', 0.6);
set('op', 'not_virus.exe');
mark('opnSel');
wait(0.4);
click('#opnOk|0.5|0.5', 0.5);
close('opn');
front('rb');
page('u2');
mark('upA');
cam(LW(1880, 1340), 1.9, 0.6);
sfx('audio/sfx/hdd_long.wav', -24, { dur: 3.6, fade: 0.5 });
move(LW(2000, 1500), 0.8);
wait(2.8);
mark('upB');
wait(0.25);
sfx('audio/sfx/ding.wav', -20);
page('done');
cam(LW(1300, 640), 1.5, 0.5);
S.lwc.push([S.now, 0, 0]);
wait(1.7);
click(LW(1486, 576), 0.6);
page('share');
cam(LW(1450, 830), 1.6, 0.5);
wait(1.5);
click(LW(1760, 918), 0.6);
page('copied');
sfx('audio/sfx/pop.wav', -22);
cam(LW(1420, 905), 2.0, 0.6);
move(LW(1300, 960), 0.9);
wait(2.4);
page('done');

// ---------- C: nobody downloads it (every road has its own dead end) ----------
const checkLw = (mins, vw, dl, hold2 = 1.3) => {
  goTab(0, 0.5);
  clk(mins);
  cam(LW(1260, 590), 2.2, 0.45, { ease: 'out' });
  move(LW(1330, 700), 0.5);
  S.lwc.push([S.now, vw, dl]);
  if (dl) sfx('audio/sfx/ding.wav', -18);
  wait(hold2);
  goTab(1, 0.5);
};
const post = (field, words, cps = 20) => {
  click(`#f-${field}|0.3|0.5`, 0.5);
  type(field, words, cps);
  paste(field, words + LINK);
  wait(0.2);
};
newTab('blank');
clk(H(6, 13));
// 1. readit, r/FreeSoftware
nav('rd1', 'readit.com/r/FreeSoftware');
const R1 = 'FREE LIME (not virus) (made by human) ';
cam('#f-rd1|0.45|0.5', 1.9, 0.5);
post('rd1', R1);
click('#rd1Btn|0.5|0.5', 0.5);
flag('rd1Post');
sfx('audio/sfx/pop.wav', -24);
cam('#rd1Mine|0.45|0.5', 2.0, 0.5);
wait(0.8);
flag('rd1Dn');
wait(1.6);
flag('rd1Rm');
sfx('audio/sfx/buzz.wav', -26);
wait(0.9);
flag('rd1C');
sfx('audio/sfx/pop.wav', -24);
move('#rd1C|0.5|0.8', 0.5);
wait(1.5);
// 2. readit, r/techsupport
clk(H(7, 2));
nav('rd2', 'readit.com/r/techsupport');
cam('#s-rd2 .rpost|0.45|0.5', 1.9, 0.5);
move('#s-rd2 .rpost p|0.7|0.5', 0.8);
wait(1.4);
const R2 = 'this makes computers faster. source: me ';
cam('#f-rd2|0.45|0.5', 1.9, 0.5);
post('rd2', R2);
click('#rd2Btn|0.5|0.5', 0.5);
flag('rd2Post');
sfx('audio/sfx/pop.wav', -24);
cam('#rd2Mine|0.45|0.5', 2.1, 0.5);
wait(0.6);
flag('rd2Dn');
wait(1.8);
flag('rd2R');
sfx('audio/sfx/pop.wav', -24);
cam('#rd2R|0.4|0.5', 2.4, 0.5);
wait(1.8);
checkLw(H(8, 40), 3, 0);
// 3. disbored
clk(H(9, 14));
nav('ds', 'disbored.com/channels/pc-builders');
cam('.dmsgs|0.5|0.75', 1.7, 0.5);
const D1 = 'free lime for your builds ';
post('ds', D1);
enter();
flag('dsPost');
sfx('audio/sfx/msg.wav', -24);
wait(0.9);
flag('dsAm');
sfx('audio/sfx/buzz.wav', -26);
wait(1.3);
flag('dsBan');
sfx('audio/sfx/blip_end.wav', -22);
cam('#dsBan|0.4|0.5', 2.1, 0.4);
wait(1.0);
flag('dsLol');
sfx('audio/sfx/msg.wav', -24);
wait(1.6);
// 4. goggle ads
clk(H(10, 2));
nav('ga', 'ads.goggle.com/campaigns/new');
cam('.gform|0.5|0.4', 1.6, 0.5);
click('#f-ga|0.3|0.5', 0.5);
type('ga', 'FREE LIME. NOT A VIRUS. DOWNLOAD NOW', 18);
click('#gaUrl|0.3|0.5', 0.45);
paste('gaUrl', LINK);
wait(0.4);
click('#gaBtn|0.5|0.5', 0.6);
busy(0.9);
flag('gaSt');
sfx('audio/sfx/buzz.wav', -26);
cam('#gaSt|0.4|0.5', 2.3, 0.5);
move('#gaUw|0.5|0.6', 0.9);
wait(2.1);
checkLw(H(11, 25), 5, 0);
// 5. viewtube: its own video, synth voice
clk(H(14, 20, 1));
nav('vt', 'viewtube.com/@user98');
mark('vtA');
cam('#vtCv|0.5|0.5', 1.7, 0.5);
sfx('audio/vo/a3a_fred.wav', -10, { vo: true, filter: SPK });
wait(5.2);
cam('#vtViews|0.5|0.5', 2.6, 0.5);
move('#vtViews|0.7|0.7', 0.5);
wait(1.3);
cam('#s-vt .cms|0.4|0.5', 2.4, 0.5);
wait(2.2);
// 6. toktik: the same thing, vertical
clk(H(15, 3, 1));
nav('tt1', 'toktik.com/@user98');
mark('tt1A');
cam('#ttBox|0.5|0.5', 1.5, 0.5);
sfx('audio/vo/a3a_fred.wav', -14, { vo: true, filter: SPK, dur: 2.6, fade: 0.3 });
wait(2.2);
cam('.tviews|0.5|0.5', 2.4, 0.5);
wait(1.4);
checkLw(H(23, 58, 1), 7, 0, 1.8);

// ---------- days pass ----------
clk(H(23, 59, 1));
cam(fit, 1, 0.5);
move('#clock|0.5|0.5', 0.6);
mark('tlA');
wait(0.4);
sfx('audio/sfx/drone.wav', -28, { dur: 5.0, fade: 1.2, fadein: 1 });
wait(4.4);
clk(H(13, 40, 2), 1);
mark('tlB');
wait(0.3);

// ---------- D: the real post on X ----------
nav('x', 'x.com/limewire');
clk(H(13, 41, 2));
cam('#xPost|0.5|0.45', 1.6, 0.6);
wait(1.6);
move('#xPost .txt|0.62|0.38', 0.9);
cam('#xPost .txt|0.5|0.45', 2.3, 0.8);
wait(2.6);
cam('#xCmp|0.5|0.5', 2.0, 0.5);
const XR = 'i exist. here is a limewire virus for old times sake: ';
post('x', XR, 16);
click('#xBtn|0.5|0.5', 0.5);
flag('xPost');
sfx('audio/sfx/pop.wav', -24);
cam('#xMine|0.5|0.55', 2.1, 0.5);
move('#xML|0.5|0.5', 0.8);
mark('xG0');
wait(1.6);
clk(H(14, 30, 2), 1);
wait(1.4);
clk(H(17, 10, 2), 1);
wait(1.6);
clk(H(19, 30, 2), 1);
wait(1.6);
flag('xKev');
sfx('audio/sfx/pop.wav', -22);
cam('#xKev|0.5|0.5', 2.2, 0.5);
wait(2.0);
checkLw(H(19, 41, 2), 2100, 14, 1.6);
cam('#xKev|0.5|0.5', 2.2, 0.4);
click('#xKevL|0.5|0.5', 0.6);

// ---------- E: kevplays opens it on stream ----------
sfx('audio/sfx/whoosh.wav', -24);
page('lb');
clk(H(19, 46, 2));
cam('#lbPl|0.55|0.5', 1.6, 0.4, { ease: 'out' });
move('#lbChat|0.5|0.97', 0.5);
mark('ks');
const KS = T.ks;
wait(0.6);
cam('#lbFace|0.4|0.5', 2.5, 1.6);
S.now = KS + 3.4;
cam('#lbChat|0.5|0.7', 2.0, 0.8);
S.now = KS + 5.2;
cam('#lbDon|0.5|0.6', 2.3, 0.5);
S.now = KS + 8.4;
cam('#lbFace|0.4|0.5', 2.5, 0.7);
S.now = KS + 11.2;
cam('#lbPl|0.2|0.3', 2.3, 1.4);
S.now = KS + 16.0;
cam('#lbPl|0.45|0.45', 1.9, 0.7);
S.now = KS + 18.2;
cam('#lbFace|0.5|0.5', 3.2, 0.7, { ease: 'out' });
S.now = KS + 23.6;
cam('#s-lb|0.68|0.5', 1.6, 1.0);
S.now = KS + 27.0;
mark('lbEnd');

// his clip, the next morning everywhere
clk(H(21, 5, 2));
nav('tt2', 'toktik.com/@kevplays');
mark('tt2A');
cam('#ttBox|0.5|0.5', 1.55, 0.5);
const TT2 = 2.2;
sfx('audio/vo/a3a_ks4.mp3', -4, { vo: true, filter: SPK, offset: TT2, dur: 7.2, fade: 0.4 });
sfx('audio/sfx/fart.wav', -21, { filter: SPK, d: 3.6 - TT2 });
wait(3.4);
cam('.tviews|0.5|0.5', 2.2, 0.6);
wait(2.4);
cam('#ttBox|0.5|0.5', 1.55, 0.5);
wait(1.2);
// quote posts
clk(H(23, 2, 2));
nav('xq', 'x.com/lore_desk');
cam('#s-xq .xpost|0.5|0.45', 1.8, 0.5);
wait(1.8);
cam('#s-xq .xqq|0.5|0.5', 2.4, 0.5);
wait(1.8);

// ---------- F1: 2:13 AM, Kevin's own screen ----------
mark('lapA');
S.glitch.push([S.now - 0.35, S.now + 0.25]);
sfx('audio/sfx/glitch.wav', -16, { d: -0.35 });
const C0 = S.now;
mark('call');
const lp = (t, x, y, ease) => S.lpts.push({ t: C0 + t, x, y, ease });
const lc = (t, x, y, s, ease = 'inOut') => S.lcam.push([C0 + t, { x, y, s }, ease]);
const lcT = (t, tgt, s, ease = 'inOut') => S.lcam.push([C0 + t, { tgt, s }, ease]);
// tiles before/after the screen share (1920x1080 coordinates of the stage)
const ST = { x: 326, y: 0 };
const L4 = [[60, 180], [614, 180], [60, 498], [614, 498]].map(([x, y]) => ({ x: ST.x + x, y: ST.y + y, w: 540, h: 304 }));
const L6 = [[23, 270], [417, 270], [811, 270], [23, 498], [417, 498]].map(([x, y]) => ({ x: ST.x + x, y: ST.y + y, w: 380, h: 214 }));
const SH = 4.6; // share screen starts
lc(0, 960, 540, 1);
lc(0.6, 960, 540, 1);
lc(2.6, 700, 500, 1.35);
lp(0, 1060, 860);
lp(3.4, 1080, 880);
lp(4.5, 967, 979, 'inOut'); // share button
S.clicks.push(C0 + 4.6);
sfx('audio/sfx/join.wav', -20, { d: SH - S.now + C0 });
lc(5.2, 820, 470, 1.25);
// the cursor moves on its own: two polite circles, a wave
for (let i = 0; i <= 24; i++) {
  const k = i / 24, a = k * Math.PI * 4;
  lp(5.5 + k * 1.6, 1100 + Math.cos(a) * 90, 560 + Math.sin(a) * 60, 'linear');
}
[[7.3, 1180, 470], [7.5, 1230, 500], [7.65, 1180, 470], [7.8, 1230, 500]].forEach(([t, x, y]) => lp(t, x, y, 'inOut'));
lc(7.6, 1500, 600, 1.4);
lp(7.9, 1690, 984);
S.clicks.push(C0 + 7.95);
const LIN = 'hi kevins friends. would you like a free lime';
F('lin').push({ at: C0 + 8.0, type: LIN, cps: LIN.length / 1.2 });
for (let i = 0; i < LIN.length; i += 2) S.keys.push(C0 + 8.0 + (i / LIN.length) * 1.2);
S.keys.push(C0 + 9.3);
F('lin').push({ at: C0 + 9.32, set: '' });
T.aiMsg = C0 + 9.32;
sfx('audio/sfx/msg.wav', -18, { d: C0 + 9.32 - S.now });
lc(9.2, 1720, 700, 1.9);
lc(9.6, 1720, 700, 1.9);
lc(10.6, L6[3].x + 190, L6[3].y + 107, 2.3);
lc(12.2, L6[0].x + 190, L6[0].y + 107, 2.3);
lc(13.3, L6[0].x + 190, L6[0].y + 107, 2.3);
lc(14.4, L6[2].x + 190, L6[2].y + 107, 2.3);
lc(16.6, L6[2].x + 190, L6[2].y + 107, 2.3);
lc(17.4, 960, 450, 1.25);
lp(10.5, 1700, 990);
// they go dark one by one; Priya gets out first
const PX = { B: 17.6, J: 18.2, K: 18.8 };
T.pLeft = C0 + 17.1;
sfx('audio/sfx/blip_end.wav', -24, { d: C0 + 17.1 - S.now });
Object.values(PX).forEach(a => sfx('audio/sfx/pixelate.wav', -27, { d: C0 + a - S.now }));
// ...and Priya comes back to the chat: her mom's computer
T.lmP1 = C0 + 19.6;
T.lmP2 = C0 + 20.5;
sfx('audio/sfx/msg.wav', -18, { d: T.lmP1 - S.now });
sfx('audio/sfx/msg.wav', -18, { d: T.lmP2 - S.now });
lc(19.4, 960, 450, 1.25);
lcT(20.0, '#lmsgs|0.5|0.8', 1.6);
lcT(21.0, '#momImg|0.5|0.5', 3.0);
lcT(23.6, '#momImg|0.5|0.45', 3.6, 'linear');
lcT(25.0, '#momImg|0.483|0.377', 16, 'in');
S.now = C0 + 25.0;
mark('lapB');
S.glitch.push([S.now - 0.3, S.now + 0.3]);
sfx('audio/sfx/glitch.wav', -16, { d: -0.3 });

// ---------- F2: the news, the channels, the banners, the library ----------
clk(H(8, 14, 3));
cam(fit, 1, 0.01);
wait(0.3);
nav('nw', 'thevergent.com');
cam('.nart h1|0.5|0.5', 1.9, 0.5);
wait(2.4);
cam('.nart p|0.5|0.5', 2.1, 0.6);
move('.nart p|0.75|0.85', 0.9);
wait(1.8);
checkLw(H(8, 30, 3), 61000, 2300, 1.6);
// a channel with 48k subscribers
clk(H(9, 40, 3));
nav('tg', 'web.telegran.org');
cam('.tgm|0.5|0.72', 1.6, 0.5);
const TG = 'found it. the not_virus from the limewire post ';
post('tg', TG, 22);
enter();
flag('tgPost');
sfx('audio/sfx/msg.wav', -22);
wait(0.9);
['tg1', 'tg2', 'tg3'].forEach(n => { flag(n); sfx('audio/sfx/msg.wav', -24); wait(0.85); });
wait(0.8);
// $50 of free banner credit
clk(H(10, 5, 3));
nav('ab', 'adbarn.net');
mark('abA');
cam('.abw|0.5|0.5', 1.5, 0.5);
wait(1.6);
cam('.abs|0.5|0.45', 2.0, 0.6);
clk(H(18, 40, 3), 1);
wait(3.4);
mark('abB');
wait(0.6);
// the library
clk(H(22, 47, 3));
nav('tt3', 'toktik.com/@sofi.stacks');
mark('tt3A');
cam('#ttBox|0.5|0.5', 1.55, 0.5);
sfx('audio/vo/a3a_lib1.mp3', -3, { vo: true, filter: SPK });
wait(4.2);
cam('.tviews|0.5|0.5', 2.0, 0.6);
wait(2.0);
cam('#ttBox|0.5|0.6', 1.8, 0.6);
wait(3.4);
checkLw(H(23, 50, 3), 1.9e6, 48000, 1.6);

// ---------- G: world.exe ----------
clk(H(2, 24, 4));
cam(fit, 1, 0.5);
wait(0.2);
open('pg');
sfx('audio/sfx/pop.wav', -20);
wait(0.4);
const CA = [19, 17];
const cellAt = ([x, y]) => `#pgcv|${(x * 6 + 3) / 720}|${(y * 6 + 3) / 336}`;
cam(cellAt([CA[0] + 4, CA[1] + 2]), 3.4, 1.0);
move('#pgcv|0.4|0.6', 1.0);
mark('mapA');
const M0 = T.mapA;
// seeds: [lon, lat, seconds after mapA, speed in cells/s, seeded from]
const SEEDS = [[-121.5, 38.6, 0, 0.5], [-118.2, 34.05, 6, 1.6, 0], [-97.7, 30.3, 7.4, 1.8, 0], [-74, 40.7, 8.3, 1.8, 0], [-79.4, 43.7, 8.8, 1.6, 3],
  [-0.1, 51.5, 10.4, 2.0, 3], [13.4, 52.5, 11.0, 2.2, 5], [-46.6, -23.5, 11.4, 2.0, 2], [3.4, 6.5, 12.8, 2.0, 5], [72.9, 19.1, 13.4, 2.4, 6],
  [116.4, 39.9, 13.9, 2.6, 9], [127, 37.6, 14.2, 2.2, 10], [139.7, 35.7, 14.5, 2.2, 11], [151.2, -33.9, 15.2, 2.0, 12], [37.6, 55.7, 15.6, 2.2, 6], [28, -26.2, 16.2, 2.0, 8]]
  .map(([lon, lat, at, v, from]) => ({ x: Math.floor((lon + 180) / 360 * 120), y: Math.floor((84 - lat) / 142 * 56), at: M0 + at, v, from }));
SEEDS.forEach((s, i) => { if (i) sfx('audio/sfx/tick.wav', -22, { d: s.at - S.now, rate: 1.3 }); });
// California: one library PC, then the library, the dorms, the campus
const CAL = [[0.3, 'PSU-LIB-PC-07', '1'], [1.8, 'PSU library', '40'], [3.3, 'PSU dorms', '380'], [4.8, 'Pacific State University', '2,300']];
CAL.forEach(([a]) => sfx('audio/sfx/pop.wav', -26, { d: M0 + a - S.now }));
const NEWS = [[2.6, 'CAMPUS IT', 'campus networks report strange farts'], [11.6, 'BRAZIL', 'not_virus detected in Brazil'],
  [15.4, 'GERMANY', 'moms are forwarding it to other moms'], [19.6, 'ANTIVIRUS LABS', 'researchers: "it just farts"']];
NEWS.forEach(([a]) => sfx('audio/sfx/ding.wav', -26, { d: M0 + a - S.now }));
S.now = M0 + 6.0;
cam(cellAt([30, 19]), 2.0, 1.6);
move('#pgTr span:nth-child(4)|0.5|0.5', 1.4);
S.now = M0 + 8.6;
click('#pgTr span:nth-child(4)|0.5|0.5', 0.3);
T.trUsb = S.now;
S.now = M0 + 10.0;
cam('#pg|0.5|0.5', 1.12, 1.6);
move('#pgTr span:nth-child(5)|0.5|0.5', 1.6);
S.now = M0 + 12.2;
click('#pgTr span:nth-child(5)|0.5|0.5', 0.3);
T.trStu = S.now;
move('#pgTr span:nth-child(6)|0.5|0.5', 2.0);
S.now = M0 + 16.6;
click('#pgTr span:nth-child(6)|0.5|0.5', 0.3);
T.trMom = S.now;
move('#pgAv|0.6|0.5', 2.6);
S.now = M0 + 18.0;
mark('avA');
sfx('audio/sfx/hdd_long.wav', -24, { dur: 6.4, fade: 0.8 });
clk(H(2, 30, 4));
S.now = M0 + 26.0;
clk(H(23, 50, 4), 1);
mark('avB');
wait(1.6);
// what it learned
front('np');
cam('#np|0.5|0.6', 2.2, 0.6);
click('#nptext|0.5|0.95', 0.5);
type('np', '\n\nlesson 1. humans like free things.', 10);
wait(1.2);
cam(fit, 1, 0.8);
wait(0.9);
// zoom out: one screen of many
mark('mosA');
sfx('audio/sfx/riser.wav', -20, { dur: 6.5, fade: 1.5 });
wait(4.6);
sfx('audio/vo/a3a_slow.wav', -3, { vo: true });
wait(1.6);
mark('mosB');
wait(1.8);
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

const ARROW = '<svg width="26" height="38" viewBox="0 0 13 19"><path d="M1 1 L1 15.5 L4.6 12.2 L7 17.8 L9.3 16.8 L7 11.4 L11.8 11.4 Z" fill="#fff" stroke="#000" stroke-width="1" stroke-linejoin="round"/></svg>';
function buildKd(node, withCursor, time) {
  [['#e74c3c', 'OBS Studio'], ['#2a9df4', 'not_virus.exe'], ['#f1c40f', 'cursed_downloads'], ['#7f8c8d', 'Recycle Bin']].forEach(([c, label], i) => {
    const ic = label === 'not_virus.exe'
      ? `<i style="background:transparent;display:flex;align-items:center;justify-content:center">${px(ICONS.lime, 3)}</i>`
      : `<i style="background:${c}"></i>`;
    node.append(el('div', { class: `ki${i === 1 ? ' nv' : ''}`, style: { left: '40px', top: `${40 + i * 130}px` }, html: ic + label }));
  });
  node.append(el('div', { class: 'tb', html: `<i style="background:#e8e8e8"></i><i style="background:#ff7a00"></i><i style="background:#5865f2"></i><i style="background:#e74c3c"></i><span>${time}</span>` }));
  node.append(el('div', { class: 'pop', html: `<b></b><div style="display:flex;align-items:center;justify-content:center;height:180px">${px(ICONS.lime, 6)}</div>` }));
  if (withCursor) node.append(el('div', { class: 'kcur', html: ARROW }));
}

// pixel lime on a canvas (same art as the desktop icon)
const LIMEART = ICONS.lime.trim().split('\n').map(s => s.trim());
const PALC = { k: '#000', w: '#fff', g: '#c0c0c0', d: '#808080', b: '#000080', B: '#0000ff', c: '#00ffff', y: '#ffff00', Y: '#808000',
  l: '#7ed321', L: '#3a8a10', r: '#ff0000', R: '#800000', t: '#008080', o: '#ff9900', p: '#ff66cc', s: '#f2d2a9', n: '#8b5a2b' };
function drawLime(g, x, y, sc) {
  LIMEART.forEach((row, j) => [...row].forEach((ch, i) => { const c = PALC[ch]; if (c) { g.fillStyle = c; g.fillRect(Math.round(x + i * sc), Math.round(y + j * sc), sc, sc); } }));
}
// the program's own promo: a rainbow, a bouncing lime, two lines of text
function promo(cv, t, lines) {
  const g = cv.getContext('2d'), W = cv.width, Hh = cv.height, v = Hh > W;
  const hue = (t * 80) % 360;
  const gr = g.createLinearGradient(0, 0, W, Hh);
  gr.addColorStop(0, `hsl(${hue},95%,55%)`); gr.addColorStop(1, `hsl(${(hue + 140) % 360},95%,42%)`);
  g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
  const sc = Math.max(2, Math.round(Math.min(W, Hh) / 40)), lw = LIMEART[0].length * sc;
  drawLime(g, (W - lw) / 2 + Math.sin(t * 2.7) * W * 0.18, Hh * 0.5 - lw / 2 - Math.abs(Math.sin(t * 4.4)) * Hh * 0.1, sc);
  g.textAlign = 'center'; g.lineJoin = 'round';
  const fs = Math.round(Math.min(W, Hh) * (v ? 0.14 : 0.15));
  g.font = `900 ${fs}px "Arial Black", Impact, sans-serif`;
  const blink = Math.floor(t * 3) % 2;
  lines.forEach((s, i) => {
    const y = i === 0 ? fs * 1.25 : Hh - fs * (v ? 2.6 : 0.55);
    g.lineWidth = fs * 0.22; g.strokeStyle = '#000'; g.strokeText(s, W / 2, y);
    g.fillStyle = (i + blink) % 2 ? '#ffff00' : '#ffffff'; g.fillText(s, W / 2, y);
  });
}

let curPath, camTrack, lapPath, lapCam, kPath;
const VAR = [];
let landCells = [], abCv, infT = [];
const DFLEX = ['rd1Mine', 'dsMine', 'dsLol', 'xMine', 'xKev', 'lmAi', 'lmP1', 'lmP2'];
// everything that appears on a page at a moment: shared by measurement and render
function vis(t) {
  const sw = (id, n) => show($(`#${id}`), on(n, t));
  sw('rd1Mine', 'rd1Post'); sw('rd1Rm', 'rd1Rm'); sw('rd1C', 'rd1C');
  sw('rd2Mine', 'rd2Post'); sw('rd2R', 'rd2R');
  sw('dsMine', 'dsPost'); sw('dsAm', 'dsAm'); sw('dsBan', 'dsBan'); sw('dsLol', 'dsLol');
  sw('gaSt', 'gaSt');
  sw('xMine', 'xPost'); sw('xKev', 'xKev');
  sw('tgMine', 'tgPost'); ['tg1', 'tg2', 'tg3'].forEach(n => sw(n, n));
}
async function build() {
  const icons = $('#icons');
  [['computer', 'My Computer'], ['recycle', 'Recycle Bin'], ['folder', 'My Music'], ['folder', 'pics 2005'], ['LIME', 'LimeWire'], ['doc', 'homework_FINAL_final.doc'], ['folder', 'GAME']]
    .forEach(([ic, label], i) => icons.append(el('div', { class: 'icon', style: { left: '6px', top: `${10 + i * 70}px` } },
      el('div', { class: 'img', html: ic === 'LIME' ? `<img src="${LIME}" width="32" height="32" style="display:block">` : icon(ic) }), el('div', {}, el('span', { class: 'lbl' }, label)))));
  $('#startico').innerHTML = icon('start', 2);
  $('#spk').innerHTML = icon('speaker', 1.4);
  $('#taskRb').innerHTML = `${icon('globe', 1)}<span id="taskRbT">Retro Browser</span>`;
  $('#taskNp').innerHTML = `${icon('notepad', 1)}plan.txt - Notepad`;
  $('#taskPg').innerHTML = `${px(ICONS.lime, 1)}not_virus - world.exe`;
  $('#cArrow').innerHTML = CURSOR_ARROW;
  $('#cWait').innerHTML = CURSOR_WAIT;
  $('#pIco').innerHTML = px(ICONS.lime, 2);
  [['folder', 'GAME'], ['folder', 'My Music'], ['folder', 'pics 2005'], ['doc', 'homework_FINAL_final.doc'], ['LIME', 'LimeWire'], ['nv', 'not_virus.exe'], ['notepad', 'plan.txt']]
    .forEach(([ic, label]) => $('#opnFiles').append(el('div', { id: ic === 'nv' ? 'opnNv' : '' },
      el('i', { html: ic === 'nv' ? px(ICONS.lime, 1) : ic === 'LIME' ? `<img src="${LIME}" width="16" height="16">` : icon(ic, 1) }), el('span', {}, label))));
  document.querySelectorAll('.tile .bt').forEach(n => { n.innerHTML = px(ICONS.bot, 5); });
  buildKd($('#kdP'), true, '7:47 PM');
  buildKd($('#kdS'), false, '2:13 AM');
  $('#kdP').style.transform = `scale(${536 / 1920})`;
  Object.assign($('#glitch').style, { width: '1920px', height: '1080px', imageRendering: 'pixelated' });
  $('#lapCur').innerHTML = ARROW;
  $('#limeBmp').innerHTML = px(ICONS.lime, 5);
  DFLEX.forEach(id => { $(`#${id}`).dataset.d = 'flex'; });
  // what the program posted, word for word
  $('#rd1T').textContent = R1 + LINK;
  $('#rd2T').textContent = R2 + LINK;
  $('#dsT').textContent = D1 + LINK;
  $('#xMineT').textContent = XR + LINK;
  $('#tgT').textContent = TG + LINK;
  abCv = el('canvas', { width: 150, height: 125, style: { width: '300px', height: '250px', display: 'block', imageRendering: 'pixelated' } });
  $('#abBan').append(abCv);
  // chat of the stream
  const msgs = $('#lbMsgs');
  LBCHAT.forEach(([, u, txt, big]) => msgs.append(el('div', { class: big ? 'big' : '' }, el('b', { style: { color: UCOL[u] || '#aaa' } }, `${u}:`), txt)));
  // world map: when each land cell catches it
  const rows = WORLD.trim().split('\n');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '#') landCells.push([x, y]); }));
  infT = landCells.map(([x, y], i) => {
    let best = 1e9;
    for (const s of SEEDS) {
      const d = Math.hypot(x - s.x, (y - s.y) * 1.3);
      best = Math.min(best, s.at + d / s.v * (0.75 + 0.5 * E.rand(i * 1.7 + s.x)));
    }
    return best;
  });
  // 48 kinds of other people's screens
  for (let v = 0; v < 48; v++) VAR.push(makeScreen(v));

  await Promise.all([...document.querySelectorAll('img')].map(i => (i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))));
  const vids = [...document.querySelectorAll('video')];
  await Promise.all(vids.map(v => (v.readyState >= 2 ? 0 : new Promise(r => v.addEventListener('loadeddata', r, { once: true })))));

  // limewire.com shots are 2560 wide; scale them into the page
  show($('#s-lw'), true);
  show($('#rb'), true);
  $('#lw').style.transform = `scale(${$('#page').clientWidth / 2560})`;
  renderTabs(['done', 'x'], 0);

  const at = (t, spec) => {
    vis(t);
    const tl = lastAt(S.tabs, t, null), ai = tl ? lastAt(S.tabs.map(([a, , i]) => [a, i]), t, 0) : 0;
    const site = PAGES[(tl || ['blank'])[ai]][2];
    document.querySelectorAll('#page > .site').forEach(nd => show(nd, nd.id === site));
    return measureEl(spec);
  };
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
  show($('#s-lw'), false);
  // Kevin's laptop: the chat column ends with Priya's photo
  show($('#lap'), true);
  ['lmAi', 'lmP1', 'lmP2'].forEach(id => show($(`#${id}`), true));
  const lm = measureIn('#lapIn', 1920);
  lapCam = track(S.lcam.map(([t, v, ez]) => [t, v.tgt ? { ...lm(v.tgt), s: v.s } : v, ez]));
  show($('#lap'), false);
  lapPath = path(S.lpts, () => 0.4);
  // Kevin's own cursor on the stream (desktop 1920x1080): drift, the icon, the double click
  const K = T.ks;
  kPath = path([{ t: K, x: 900, y: 600 }, { t: K + 4, x: 980, y: 560 }, { t: K + 9, x: 700, y: 430 }, { t: K + 13, x: 300, y: 260 },
    { t: K + 15.2, x: 90, y: 196 }, { t: K + 17.5, x: 92, y: 198 }, { t: K + 22, x: 120, y: 236 }], () => 1.5);
}

function makeScreen(v) {
  const c = document.createElement('canvas');
  c.width = 192; c.height = 108;
  const g = c.getContext('2d');
  const r = k => E.rand(v * 13.1 + k);
  const h1 = Math.floor(r(1) * 360), h2 = (h1 + 40 + r(2) * 140) % 360;
  const gr = g.createLinearGradient(0, 0, 192 * r(3), 108);
  gr.addColorStop(0, `hsl(${h1},${40 + r(4) * 40}%,${25 + r(5) * 35}%)`);
  gr.addColorStop(1, `hsl(${h2},${40 + r(6) * 40}%,${10 + r(7) * 30}%)`);
  g.fillStyle = gr; g.fillRect(0, 0, 192, 108);
  const nw = Math.floor(r(8) * 3);
  for (let i = 0; i < nw; i++) {
    const x = 10 + r(10 + i) * 90, y = 8 + r(20 + i) * 40, w = 50 + r(30 + i) * 70, hh = 30 + r(40 + i) * 40;
    g.fillStyle = r(50 + i) > 0.5 ? '#f3f3f3' : '#24262b'; g.fillRect(x, y, w, hh);
    g.fillStyle = r(50 + i) > 0.5 ? '#d9d9d9' : '#33363c'; g.fillRect(x, y, w, 5);
    g.fillStyle = r(50 + i) > 0.5 ? '#c9c9c9' : '#4a4d55';
    for (let l = 0; l < 4; l++) g.fillRect(x + 5, y + 10 + l * 6, w * (0.4 + r(60 + i * 4 + l) * 0.5), 2);
  }
  g.fillStyle = r(70) > 0.5 ? 'rgba(15,15,25,.85)' : 'rgba(230,230,235,.8)';
  if (r(71) > 0.35) g.fillRect(0, 100, 192, 8); else g.fillRect(70, 98, 52, 8);
  // the little guest in the corner
  const bot = ICONS.bot.trim().split('\n').map(s => s.trim());
  bot.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    g.fillStyle = ch === 'k' ? '#0d1a05' : ch === 'b' ? '#3a8a10' : '#9bff3c';
    g.fillRect(172 + x, 82 + y, 1, 1);
  }));
  return c;
}

// ---------- data ----------
const WORLD = `
...............................########..#..#########...................................................................
............................###########################.........#####......................##...........................
....................#......#######..##################..........##...........................##.........................
...................#.####.#.#####.......##############.........................##........#########........##............
..................#######.###.#####......############........................##....#..#################...####..........
......#######..#####.#####.##########.....###########.............#####...........##################################.##.
##...############################..####...########...............#######################################################
###.#############################.#####...#####.....###........#########################################################
.....########################.....####.....###................####.#####################################################
.....######.#################.....###.#.......................####.#############################################.####...
.......##......###############....######..................#...####.########################################.....##......
................#################.#######................###...###########################################......##......
.................#########################...............###################################################....#.......
.................#########################................##################################################............
..................#####################..#.................###############################################.#............
..................######################...................###########.###################################.#............
..................###################....................####..##.####.#.###############################...#............
...................################......................###.....###.##################################...#.............
...................################......................###.###...#.################################.#..##.............
....................###############.......................######........############################..#.###.............
.....................############........................########..##..##############################..#................
.....................##########.#.......................#############################################...................
......................######....##.....................#############################################....................
.......................#####...........................########################...###################...................
.........................###..#.###...................##################.#######...###############......................
.........................###.##...###.................#########################.....#####..######.......................
..........................#####.......................###################.####......####...#####....#...................
.............................###......................#######################........##.....#####...#...................
...............................#...##.................#####################.#........##......####....#..................
................................########...............######################........##..............#..................
..................................#######...............#####################.........#......#.......#..................
..................................#########..............#....##############................###...##....................
.................................##########....................############..................##.####....................
.................................############..................###########...................##.###.#...#...............
.................................##############................###########....................#..##.#...####............
.................................###############................#########......................#..........###.#.........
.................................################...............#########........................#........####..........
..................................##############................##########..............................................
..................................#############.................##########..#..........................###.#............
...................................############.................#########..##........................#####.##...........
....................................###########.................########...##.......................#########...........
....................................###########.................########..##......................############..........
....................................#########....................#######..##......................#############.........
....................................########.....................######...........................#############.........
....................................########.....................######...........................#############.........
....................................#######.......................####............................#############.........
....................................######........................###.............................###....######.........
...................................######.................................................................####........#.
...................................#####....................................................................#.........#.
...................................####.....................................................................##.......#..
...................................####.............................................................................##..
...................................###..............................................................................#...
...................................###..................................................................................
...................................##...................................................................................
....................................##..................................................................................
........................................................................................................................
`;
// [seconds from stream start, user, text, big]
const UCOL = { mossy_: '#9b59b6', trent: '#3498db', gabe_irl: '#e67e22', lunaaa: '#e84393', dadbod_dev: '#1abc9c', xXpwnXx: '#e74c3c', hal9001: '#95a5a6', sk8rjen: '#f1c40f' };
const LBCHAT = [
  [-7, 'mossy_', 'first time catching this live'], [-5, 'trent', 'THE LIMEWIRE REPLY FILE'], [-3, 'gabe_irl', 'its the one from the 72 trillion post'],
  [-1, 'sk8rjen', 'limewire.com/d/b6ptX#a9WG...'], [0.8, 'lunaaa', 'dont do it kev'], [2.0, 'dadbod_dev', 'it literally says not virus'],
  [3.2, 'trent', 'thats exactly what a virus would say'], [4.3, 'xXpwnXx', 'DO IT'], [5.0, 'hal9001', 'kev u have a family'],
  [7.0, 'gabe_irl', 'run it in a VM bro'], [8.0, 'xXpwnXx', 'VM is for cowards'], [9.3, 'lunaaa', 'kev pls'],
  [10.6, 'dadbod_dev', '1.4mb what could go wrong'], [12.1, 'sk8rjen', 'cursed #47'], [13.9, 'trent', 'here we go'],
  [15.9, 'hal9001', '...'], [16.7, 'mossy_', 'its loading??'], [17.7, 'gabe_irl', 'frozen lol'],
  [18.9, 'xXpwnXx', 'LMAOOOO', 1], [19.2, 'lunaaa', 'IT FARTED', 1], [19.5, 'trent', 'NAHHH', 1], [19.9, 'dadbod_dev', 'bro got gassed', 1],
  [20.4, 'mossy_', 'best $5 ever spent'], [20.9, 'sk8rjen', 'clip it clip it'], [21.4, 'lunaaa', 'FART.EXE', 1],
  [22.1, 'hal9001', 'we lost him'], [22.6, 'gabe_irl', 'F'], [22.8, 'trent', 'F'], [23.0, 'sk8rjen', 'F'],
  [24.1, 'xXpwnXx', 'chat its in his pc now lol'], [25.6, 'dadbod_dev', 'kev say something'],
];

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
const DAYS = ['Wednesday, December 16, 2026', 'Thursday, December 17, 2026', 'Friday, December 18, 2026', 'Saturday, December 19, 2026', 'Sunday, December 20, 2026'];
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
const winIds = ['rb', 'np', 'props', 'opn', 'pg'];
const fmtK = n => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${Math.round(n / 1e3)}K` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : `${Math.round(n)}`);
const n0 = n => Math.round(n).toLocaleString('en-US');
// log-space keyframes: [[t, value], ...]
const logK = (kf, t) => {
  if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) {
    const [a, x] = kf[i - 1], [b, y] = kf[i];
    if (t <= b) return Math.exp(lerp(Math.log(1 + x), Math.log(1 + y), (t - a) / (b - a))) - 1;
  }
  return kf[kf.length - 1][1];
};
function renderTabs(list, active) {
  $('#tabs').innerHTML = list.map((k, i) => `<div class="tab${i === active ? ' on' : ''}"><i class="fav" style="background:${PAGES[k][3]}"></i><span class="ttl">${PAGES[k][1]}</span></div>`).join('') + '<div class="plus">+</div>';
}
let tabsKey = '';
// talk intervals on the call, seconds from T.call
const TALK = { B: [[0.48, 2.75], [12.69, 13.32]], K: [[3.04, 5.31], [8.2, 9.0]], J: [[6.0, 7.0], [15.4, 16.9]], P: [[9.6, 11.9]] };
const OFF = { B: 0, K: 1.2, J: 1.9, P: 1.0 };
const XL = [[0, 0], [0.6, 3], [3.0, 41], [4.6, 2200], [6.2, 38000], [40, 61000]];
const HOSTS = [[0, 1], [1.8, 40], [3.3, 380], [4.8, 2300], [10, 24000], [16, 190000], [22, 610000], [26, 1048576]];
const TOK = {
  tt1: { u: '@user98', c: 'free lime not virus #free #lime #notvirus', v: [[0, 11]], l: 0 },
  tt2: { u: '@kevplays', c: 'opened the file from the limewire reply guy. it farted at me', v: [[0, 12000], [7, 4.1e6]], l: 0.11 },
  tt3: { u: '@sofi.stacks', c: 'every pc in the uni library makes this noise now', v: [[0, 800], [9, 1.3e6]], l: 0.14 },
};

async function render(t) {
  const cm = camTrack(t);
  const fx = 240 + 1.8 * cm.x, fy = 1.8 * cm.y;
  const shake = noise(t * 0.7, 9) * 1.2;
  let wt = `translate(${960 + shake}px, 540px) scale(${cm.s}) translate(${-fx}px, ${-fy}px)`;
  // the zoom-out at the end: the old PC becomes one screen among many
  const mk = prog(t, T.mosA, T.mosB + 1.2, 'inOut');
  const n = Math.pow(2, 4 * mk);
  const hs = 1920 / Math.pow(n, 0.7);
  if (t >= T.mosA) wt = `translate(960px, 540px) scale(${hs / 1920}) translate(-960px, -540px)`;
  $('#world').style.transform = wt;
  $('#fade').style.opacity = 1 - prog(t, 0, 0.9) + prog(t, T.fadeA, DUR - 0.1);
  const mins = clockAt(t), hod = (mins % 1440) / 60;
  const day = clamp(Math.min((hod - 5.5) / 2, (20.5 - hod) / 2));
  $('#desk').style.filter = `brightness(${(1 + noise(t * 3, 3) * 0.03) * (0.72 + 0.28 * day)}) contrast(1.05) saturate(1.1)`;

  // windows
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
  for (const [id, tk] of [['rb', 'taskRb'], ['np', 'taskNp'], ['pg', 'taskPg']]) {
    $(`#${tk}`).style.display = id === 'rb' || lastAt(S.wins[id] || [], t, false) ? '' : 'none';
    $(`#${tk}`).classList.toggle('on', top === id && lastAt(S.wins[id] || [], t, false));
  }
  const blink = Math.floor(t * 1.9) % 2 === 0;

  // desktop file
  const nk = prog(t, T.nvA + 0.15, T.nvB, 'linear');
  show($('#nvIcon'), t >= T.nvA);
  if (t >= T.nvA) {
    const art = LIMEART;
    const cells = [];
    art.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') cells.push([x, y, E.rand(x * 17 + y * 3.1)]); }));
    cells.sort((a, b) => a[2] - b[2]);
    const shown = new Set(cells.slice(0, Math.ceil(nk * cells.length)).map(([x, y]) => `${x},${y}`));
    const partial = art.map((row, y) => [...row].map((ch, x) => (shown.has(`${x},${y}`) ? ch : '.')).join('')).join('\n');
    const key = `${shown.size}`;
    if ($('#nvImg').dataset.k !== key) { $('#nvImg').innerHTML = px(partial, 2); $('#nvImg').dataset.k = key; }
    $('#nvLbl').style.visibility = t >= T.nvB ? 'visible' : 'hidden';
  }
  $('#nvLbl').textContent = t >= T.renB ? 'not_virus.exe' : 'definitely_not_virus.exe';
  $('#nvLbl').style.opacity = between(t, T.renA, T.renB) ? 0 : 1;
  $('#nvIcon').classList.toggle('sel', between(t, T.nvSel, T.upA) && !between(t, T.renA, T.renB));
  const rs = lastAt(S.ren, t, null);
  show($('#ren'), !!rs && between(t, T.renA, T.renB));
  if (rs) {
    const full = 'definitely_not_virus.exe', cr = '<span style="border-left:1px solid #000;margin-left:-1px"></span>';
    $('#ren').innerHTML = rs === 'all' ? `<span class="s">${full}</span>` : rs === 'home' ? cr + full
      : rs === 'del' ? cr + 'not_virus.exe' : `<span class="s">${full.slice(0, +rs.slice(3))}</span>${cr}${full.slice(+rs.slice(3))}`;
  }
  // context menu and properties
  show($('#ctx'), between(t, T.ctxA, T.ctxB));
  Object.assign($('#ctx').style, { left: '52px', top: '386px' });
  $('#ctxProps').classList.toggle('hot', t >= T.ctxHot);
  const ver = t >= T.pVer;
  $('#pGen').classList.toggle('on', !ver); $('#pVer').classList.toggle('on', ver);
  show($('#pGenL'), !ver); show($('#pVerL'), ver);
  // file dialog
  $('#opnNv').classList.toggle('on', t >= T.opnSel);
  $('#f-op').textContent = val('op', t);

  // browser tabs and pages
  const tl = lastAt(S.tabs, t, null);
  const list = tl ? tl : ['blank'], ai = tl ? lastAt(S.tabs.map(([a, , i]) => [a, i]), t, 0) : 0;
  const tk = list.join(',') + ai;
  if (tk !== tabsKey) { renderTabs(list, ai); tabsKey = tk; }
  const pk = list[ai];
  const P = PAGES[pk];
  document.querySelectorAll('#page > .site').forEach(nd => show(nd, nd.id === P[2]));
  $('#f-rb').textContent = val('rb', t);
  $('#rbT').textContent = `${P[1]} - Retro Browser`;
  $('#taskRbT').textContent = tl ? `${P[1].slice(0, 12)}...` : 'Retro Browser';
  $('#rbStatus').textContent = isWaiting(t) ? `Opening page ${val('rb', t).split('/')[0] || ''}...` : 'Done';
  vis(t);
  // limewire.com
  ['u0', 'u2', 'done', 'share', 'copied'].forEach(k => { $(`#lw-${k}`).style.display = k === pk ? 'block' : 'none'; });
  const upc = prog(t, T.upA + 0.2, T.upB, 'inOut') * 100;
  ['lwHd', 'lwRow', 'lwBar'].forEach(id => { $(`#${id}`).style.display = pk === 'u2' ? 'flex' : 'none'; });
  $('#lwHd').textContent = $('#lwRow').textContent = `${Math.floor(upc)}%`;
  $('#lwFill').style.width = `${upc}%`;
  const [, vw, dl] = S.lwc.filter(([a]) => t >= a).pop() || [0, 0, 0];
  [['lwVw', vw], ['lwDl', dl]].forEach(([id, x]) => {
    const nd = $(`#${id}`), s = fmtK(x);
    nd.style.display = pk === 'done' ? 'flex' : 'none';
    nd.textContent = s;
    Object.assign(nd.style, { width: 'auto', paddingRight: '4px', fontSize: s.length >= 3 ? '25px' : '33px' });
  });
  $('#lwDl').style.color = dl ? '#0a7a3c' : '#111';
  $('#lwDl').style.fontWeight = dl ? 700 : 400;

  // comment boxes: typed text until it is posted
  for (const f of ['rd1', 'rd2', 'ds', 'x', 'tg']) $(`#f-${f}`).textContent = on(`${f}Post`, t) ? '' : val(f, t);
  // readit
  $('#rd1Sc').textContent = Math.round(lerp(1, -14, prog(t, T.rd1Dn, T.rd1Dn + 1.4, 'out')));
  $('#rd1Ago').textContent = on('rd1Rm', t) ? '1 min ago' : 'just now';
  $('#rd2Sc').textContent = Math.round(lerp(1, -31, prog(t, T.rd2Dn, T.rd2Dn + 1.6, 'out')));
  // disbored
  $('#f-ds').dataset.ph = on('dsBan', t) ? 'You do not have permission to send messages in this channel.' : 'Message #general';
  // goggle ads
  $('#f-ga').textContent = val('ga', t);
  $('#gaUrl').textContent = val('gaUrl', t);
  $('#gaH').textContent = val('ga', t) || 'Headline';
  $('#gaU').textContent = val('gaUrl', t) ? 'limewire.com' : 'example.com';
  // viewtube and toktik: its own videos
  if (pk === 'vt') promo($('#vtCv'), t - T.vtA, ['FREE LIME', 'NOT VIRUS']);
  if (P[2] === 's-tt') {
    const tt = TOK[pk], a = T[`${pk}A`], e = t - a;
    show($('#ttCv'), pk === 'tt1'); show($('#ttK'), pk === 'tt2'); show($('#ttS'), pk === 'tt3');
    if (pk === 'tt1') promo($('#ttCv'), e, ['FREE LIME', 'NOT VIRUS']);
    if (pk === 'tt2') await E.seekVideo($('#ttK'), TT2 + Math.max(0, e));
    if (pk === 'tt3') await E.seekVideo($('#ttS'), Math.max(0, e));
    const v = logK(tt.v, e);
    $('#ttU').textContent = tt.u; $('#ttC').textContent = tt.c;
    $('#ttV').textContent = fmtK(v);
    $('#ttL').textContent = fmtK(v * tt.l); $('#ttM').textContent = fmtK(v * tt.l * 0.04); $('#ttSh').textContent = fmtK(v * tt.l * 0.09);
  }
  // x.com: our reply under the real post
  const xl = t < T.xG0 ? 0 : logK(XL, t - T.xG0);
  $('#xML').textContent = fmtK(xl);
  $('#xMV').textContent = fmtK(xl * 40 + 12);
  $('#xMR').textContent = fmtK(xl * 0.03);
  $('#xMT').textContent = fmtK(xl * 0.08);
  $('#xML').parentNode.classList.toggle('hot', xl >= 1000);
  const ago = mins - H(13, 43, 2);
  $('#xAgo').textContent = ago < 1 ? 'now' : ago < 60 ? `${Math.floor(ago)}m` : `${Math.floor(ago / 60)}h`;
  // adbarn
  if (pk === 'ab') {
    const k = prog(t, T.abA, T.abB, 'in');
    $('#abI').textContent = n0(1.2e6 * k); $('#abC').textContent = n0(8400 * k); $('#abSt').textContent = n0(3100 * k);
    promo(abCv, t - T.abA, ['FREE LIME', 'CLICK HERE']);
  }
  // LIVEBOX
  if (P[2] === 's-lb') {
    const ls = t - T.ks;
    const s2 = ls >= 15.02;
    show($('#ks3'), !s2); show($('#ks4'), s2);
    await E.seekVideo(s2 ? $('#ks4') : $('#ks3'), s2 ? ls - 15.02 : Math.max(0, ls));
    $('#lbN').textContent = Math.round(340 + clamp(ls / 24) * 260 + noise(t, 4) * 3);
    show($('#lbDon'), between(ls, 5.6, 9.6));
    [...$('#lbMsgs').children].forEach((m, i) => { m.style.display = ls >= LBCHAT[i][0] ? 'block' : 'none'; });
    const kc = kPath(t);
    $('#kdP .kcur').style.transform = `translate(${kc.x}px, ${kc.y}px)`;
    $('#kdP .nv').classList.toggle('sel', ls > 15.45);
    show($('#kdP .pop'), between(ls, 16.2, 18.9));
  }

  // notepad
  $('#f-np').textContent = val('np', t);
  const npIn = $('#npin'), over = Math.ceil((npIn.offsetHeight - 245) / 17) * 17;
  npIn.style.transform = `translateY(${-Math.max(0, over)}px)`;
  $('#npCaret').style.opacity = top === 'np' && blink ? 1 : 0;

  // world.exe
  if (lastAt(S.wins.pg || [], t, false)) renderMap(t, mins);

  // clock, date tooltip, cursor
  $('#clock').textContent = fmtClock(mins);
  show($('#tip'), between(t, T.tlA + 0.3, T.tlB + 0.2));
  $('#tip').textContent = DAYS[Math.min(4, Math.floor(mins / 1440))];
  const c = curPath(t);
  const waiting = isWaiting(t);
  $('#cursor').style.transform = `translate(${c.x}px, ${c.y}px)`;
  show($('#cArrow'), !waiting);
  show($('#cWait'), waiting);
  $('#cWait').style.transform = waiting ? 'translate(-8px,-10px)' : '';

  // ---- Kevin's screen ----
  const inLap = between(t, T.lapA, T.lapB);
  show($('#lap'), inLap);
  if (inLap) await renderLap(t);

  // ---- mosaic ----
  show($('#mos'), t >= T.mosA);
  show($('#heart'), t >= T.mosA + 0.3);
  if (t >= T.mosA) {
    const g = $('#mos').getContext('2d');
    g.fillStyle = '#050505'; g.fillRect(0, 0, 1920, 1080);
    const tw = 1920 / n, th = 1080 / n, hh = hs * 9 / 16;
    const hx = 960 - hs / 2, hy = 540 - hh / 2;
    const N = Math.ceil(n / 2) + 1, gap = Math.max(0.6, tw * 0.015);
    for (let j = -N; j <= N; j++) for (let i = -N; i <= N; i++) {
      const x = 960 - tw / 2 + i * tw, y = 540 - th / 2 + j * th;
      if (x > 1920 || y > 1080 || x + tw < 0 || y + th < 0) continue;
      if (x + tw > hx && x < hx + hs && y + th > hy && y < hy + hh) continue;
      const vi = Math.floor(E.rand(i * 31.7 + j * 7.3 + 5) * 48);
      g.globalAlpha = 0.55 + 0.45 * clamp((n - Math.max(Math.abs(i), Math.abs(j)) * 2) / 2);
      g.drawImage(VAR[vi], x + gap, y + gap, tw - 2 * gap, th - 2 * gap);
    }
    g.globalAlpha = 1;
    g.clearRect(hx, hy, hs, hh);
    Object.assign($('#heart').style, { left: `${hx}px`, top: `${hy}px`, width: `${hs}px`, height: `${hh}px` });
  }

  // glitch between the two screens
  const gw = S.glitch.find(([a, b]) => between(t, a, b));
  show($('#glitch'), !!gw);
  if (gw) {
    const g = $('#glitch').getContext('2d');
    g.clearRect(0, 0, 480, 270);
    const f = Math.floor(t * 30);
    for (let i = 0; i < 26; i++) {
      const r = k => E.rand(f * 7.1 + i * 3.3 + k);
      g.fillStyle = r(1) > 0.6 ? '#c6ff3c' : r(2) > 0.5 ? '#000' : `rgba(255,255,255,${r(3) * 0.6})`;
      g.fillRect(r(4) * 480, r(5) * 270, 20 + r(6) * 240, 1 + r(7) * 14);
    }
  }
}

// a strategy game the program wrote for itself
function renderMap(t, mins) {
  const e = t - T.mapA;
  const g = $('#pgcv').getContext('2d');
  g.fillStyle = '#0b1220'; g.fillRect(0, 0, 720, 336);
  g.strokeStyle = 'rgba(80,110,150,.12)'; g.lineWidth = 1;
  for (let x = 0; x <= 720; x += 60) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, 336); g.stroke(); }
  for (let y = 0; y <= 336; y += 48) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(720, y + 0.5); g.stroke(); }
  landCells.forEach(([x, y], i) => {
    const k = prog(t, infT[i], infT[i] + 0.7, 'out');
    g.fillStyle = k <= 0 ? '#2a3345' : k >= 1 ? '#c6ff3c' : `rgb(${lerp(42, 198, k)},${lerp(51, 255, k)},${lerp(69, 60, k)})`;
    g.fillRect(x * 6, y * 6, 5, 5);
  });
  // flights
  SEEDS.forEach(s => {
    if (s.from === undefined) return;
    const f = SEEDS[s.from], a = s.at - 1.0;
    const k = prog(t, a, s.at, 'inOut'), fade = 1 - prog(t, s.at, s.at + 2.5);
    if (k <= 0 || fade <= 0) return;
    const x0 = f.x * 6 + 3, y0 = f.y * 6 + 3, x1 = s.x * 6 + 3, y1 = s.y * 6 + 3;
    const cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - Math.abs(x1 - x0) * 0.25 - 12;
    g.strokeStyle = `rgba(198,255,60,${0.75 * fade})`; g.lineWidth = 1.5; g.setLineDash([4, 3]);
    g.beginPath(); g.moveTo(x0, y0);
    const N = 24;
    for (let i = 1; i <= N * k; i++) { const u = i / N; g.lineTo((1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * cx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * cy + u * u * y1); }
    g.stroke(); g.setLineDash([]);
  });
  // rings where it lands
  SEEDS.forEach(s => {
    const p = prog(t, s.at, s.at + 0.9, 'out');
    if (p <= 0 || p >= 1) return;
    g.strokeStyle = `rgba(198,255,60,${1 - p})`; g.lineWidth = 2;
    g.beginPath(); g.arc(s.x * 6 + 3, s.y * 6 + 3, 4 + p * 26, 0, Math.PI * 2); g.stroke();
  });
  // California, where it started
  const ca = SEEDS[0];
  const cal = CAL.filter(([a]) => e >= a).pop();
  if (cal && e < 9) {
    const x = ca.x * 6 + 12, y = ca.y * 6 - 26;
    g.font = 'bold 11px Verdana'; const w = Math.max(g.measureText(cal[1]).width, 60) + 16;
    g.fillStyle = 'rgba(10,14,24,.9)'; g.fillRect(x, y, w, 32);
    g.strokeStyle = '#c6ff3c'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w, 32);
    g.fillStyle = '#c6ff3c'; g.fillText(cal[1], x + 8, y + 13);
    g.fillStyle = '#fff'; g.font = '10px Verdana'; g.fillText(`${cal[2]} infected`, x + 8, y + 26);
    g.strokeStyle = '#c6ff3c'; g.beginPath(); g.moveTo(x, y + 32); g.lineTo(ca.x * 6 + 4, ca.y * 6 + 2); g.stroke();
  }
  // counters
  const hosts = e < 0 ? 1 : logK(HOSTS, e);
  $('#pgInf').textContent = n0(hosts);
  $('#pgHl').textContent = n0(2184000000 - hosts);
  $('#pgDay').textContent = Math.floor(mins / 1440) + 1;
  const av = clamp(e / 26) * 2.1;
  $('#pgAv').style.width = `${av / 2.1 * 9}%`;
  $('#pgAvT').textContent = `${av.toFixed(1)}%`;
  const tr = [1, 1, 1, on('trUsb', t), on('trStu', t), on('trMom', t)];
  [...$('#pgTr').children].forEach((s, i) => s.classList.toggle('on', !!tr[i]));
  const spent = (on('trUsb', t) ? 1 : 0) + (on('trStu', t) ? 5 : 0) + (on('trMom', t) ? 2 : 0);
  $('#pgLp').textContent = Math.max(0, Math.floor(6 + Math.max(0, e) * 0.9) - spent);
  const nw = NEWS.filter(([a]) => between(e, a, a + 3.4)).pop();
  show($('#pgNews'), !!nw);
  if (nw) $('#pgNews').innerHTML = `<b>${nw[1]}</b>${nw[2]}`;
}

async function renderLap(t) {
  const lt = t - T.call;
  const lc = lapCam(t);
  $('#lapIn').style.transform = `translate(960px, 540px) scale(${lc.s}) translate(${-lc.x}px, ${-lc.y}px)`;
  const sk = prog(lt, SH, SH + 0.45, 'inOut');
  const tiles = { B: 0, K: 1, J: 2, P: 3 };
  for (const [who, i] of Object.entries(tiles)) {
    const a = L4[i], b = L6[i];
    const node = $(`#t${who}`);
    Object.assign(node.style, { left: `${lerp(a.x, b.x, sk) - ST.x}px`, top: `${lerp(a.y, b.y, sk)}px`, width: `${lerp(a.w, b.w, sk)}px`, height: `${lerp(a.h, b.h, sk)}px` });
    const vid = $(`#v${who}`);
    const vt = lt - OFF[who];
    await E.seekVideo(vid, Math.max(0, vt));
    node.classList.toggle('talk', TALK[who].some(([x, y]) => between(lt, x, y)));
    const pa = PX[who];
    const cv = node.querySelector('canvas.pxl');
    const pk = pa ? prog(lt, pa, pa + 0.9, 'in') : 0;
    show(cv, pk > 0);
    show(node.querySelector('.bt'), pk >= 1);
    if (pk > 0) {
      const W = node.offsetWidth, Hh = node.offsetHeight;
      const blk = lerp(2, 40, pk);
      cv.width = Math.max(2, Math.ceil(W / blk)); cv.height = Math.max(2, Math.ceil(Hh / blk));
      const g = cv.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.drawImage(vid, 0, 0, cv.width, cv.height);
      if (pk >= 1) { g.fillStyle = 'rgba(0,0,0,0.82)'; g.fillRect(0, 0, cv.width, cv.height); }
      else { g.fillStyle = `rgba(155,255,60,${0.25 * Math.sin(pk * Math.PI)})`; g.fillRect(0, 0, cv.width, cv.height); }
    }
  }
  $('#pLeft').style.display = lt >= T.pLeft - T.call ? 'flex' : 'none';
  $('#vuP').style.opacity = lt >= T.pLeft - T.call ? 0.3 : 1;
  const sh = $('#tShare');
  show(sh, lt >= SH);
  const s5 = L6[4];
  Object.assign(sh.style, { left: `${s5.x - ST.x}px`, top: `${s5.y}px`, width: `${s5.w}px`, height: `${s5.h}px`, opacity: sk });
  $('#kdS').style.transform = `scale(${s5.w / 1920})`;
  $('#liveTag').style.display = lt >= SH ? 'inline' : 'none';
  $('#shBtn').classList.toggle('on', lt >= SH);
  $('#lin').textContent = val('lin', t);
  $('#lmAi').style.display = t >= T.aiMsg ? 'flex' : 'none';
  $('#lmP1').style.display = t >= T.lmP1 ? 'flex' : 'none';
  $('#lmP2').style.display = t >= T.lmP2 ? 'flex' : 'none';
  const c = lapPath(t);
  $('#lapCur').style.transform = `translate(${c.x}px, ${c.y}px)`;
  $('#lapGl').style.display = Object.values(PX).some(a => between(lt, a, a + 0.9)) ? 'block' : 'none';
  $('#lapGl').style.opacity = 0.5 + 0.5 * E.rand(Math.floor(t * 24));
}

// ---------- audio ----------
const vo = (src, at, filter) => ({ at, src, gain: -2, vo: true, ...(filter ? { filter } : {}) });
const cues = [
  { at: 0, src: 'audio/sfx/room.wav', gain: -35, loop: true, dur: T.lapA, fade: 0.3 },
  { at: T.lapB, src: 'audio/sfx/room.wav', gain: -35, loop: true, dur: DUR - T.lapB, fadein: 0.4, fade: 2 },
  { at: T.lapA, src: 'audio/sfx/room.wav', gain: -23, loop: true, dur: T.lapB - T.lapA, offset: 7 },
  { at: 0, src: 'audio/sfx/fan.wav', gain: -36, loop: true, dur: T.lapA, fade: 0.3 },
  { at: T.lapB, src: 'audio/sfx/fan.wav', gain: -36, loop: true, dur: DUR - T.lapB, fadein: 0.4, fade: 2 },
  // the stream: his voice through his mic, the donation, his double click, the fart
  vo('audio/vo/a3a_ks3.mp3', T.ks, SPK),
  vo('audio/vo/a3a_ks4.mp3', T.ks + 15.02, SPK),
  { at: T.ks + 5.6, src: 'audio/sfx/ding.wav', gain: -20, filter: SPK },
  { at: T.ks + 15.45, src: 'audio/sfx/click.wav', gain: -20, filter: SPK }, { at: T.ks + 15.58, src: 'audio/sfx/click.wav', gain: -20, filter: SPK },
  { at: T.ks + 16.2, src: 'audio/sfx/hdd_soft.wav', gain: -28, filter: SPK, dur: 2.2, fade: 0.3 },
  { at: T.ks + 18.6, src: 'audio/sfx/fart.wav', gain: -21, filter: SPK },
  ...Object.entries(OFF).map(([w, o]) => ({ ...vo(`audio/vo/a3a_${{ B: 'bd1', K: 'kd1', J: 'jd1', P: 'pd1' }[w]}.mp3`, T.call + o, 'highpass=f=110'), gain: -10 })),
  ...S.sfx,
  ...S.clicks.map(at => ({ at, src: 'audio/sfx/click.wav', gain: -17 })),
  ...S.keys.map(at => ({ at, src: 'audio/sfx/tick.wav', gain: -27, rate: 0.7 })),
];
const FX_TRIM = 4;
cues.forEach(c => { if (!c.vo) c.gain += FX_TRIM; });

Scene.define({ duration: DUR, build, render, cues });
