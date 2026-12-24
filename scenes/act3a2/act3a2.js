// ACT 3a-2 "LESSON 2": a million weak computers are not enough, so the program goes looking for a big one,
// and finds out that big computers belong to humans too.
const { $, el, prog, track, typer, typerKeyTimes, path, noise, lerp, clamp, between } = E;
const LIME = '../../ref/limewire/LimeWire.png';

// ---------- director's script ----------
const S = { now: 0, pts: [], gpts: [], clicks: [], gclicks: [], keys: [], cam: [], fields: {}, front: [], T: {}, waits: [], sfx: [], clock: [],
  tabs: [], wins: {} };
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
const H = (h, m, day = 0) => day * 1440 + h * 60 + m;
// Greg's own cursor on his screen (coordinates inside #fo)
const gmove = (tgt, dur = 0.6, o = {}) => { hold(S.gpts); S.now += dur; S.gpts.push({ t: S.now, tgt, ...o }); };
const gclick = (tgt, dur) => { if (tgt) gmove(tgt, dur); S.now += 0.08; S.gclicks.push(S.now); S.now += 0.14; };

const PAGES = {
  gogH: ['http://www.goggle.com/', 'Goggle', 's-gog', '#2f6fd6', 'gogHome'],
  gogR: ['http://www.goggle.com/search?q=where+do+big+computers+live', 'where do big computers live - Goggle Search', 's-gog', '#2f6fd6', 'gogRes'],
  awzS: ['https://portal.awz.com/signup?free=1', 'Create an AWZ account', 's-awz', '#ff9900', 'awzSign'],
  awzC: ['https://console.awz.com/console/home?region=us-west-2', 'AWZ Management Console', 's-awz', '#ff9900', 'awzCon'],
  awzS4: ['https://console.awz.com/s4/buckets/create', 'S4 Management Console', 's-awz', '#ff9900', 'awzS4'],
  lo: ['https://www.linkedout.com/feed/', 'LinkedOut', 's-lo', '#1f6fb2', ''],
  loR: ['https://www.linkedout.com/search/results/people/?keywords=AWZ%20infrastructure', '"AWZ infrastructure" | LinkedOut', 's-lo', '#1f6fb2', ''],
};
let tabs = [], act = 0;
const snapTabs = () => S.tabs.push([S.now, [...tabs], act]);
const page = key => { tabs[act] = key; snapTabs(); set('rb', PAGES[key][0]); };
const newTab = key => { S.keys.push(S.now, S.now + 0.07); tabs.push(key); act = tabs.length - 1; snapTabs(); set('rb', PAGES[key][0]); S.now += 0.15; };

const SVC = [
  ['EC5', '#ff9900', 'Elastic Compute Cloud Cloud', 'Rent a computer by the second.'],
  ['S4', '#3f8624', 'Simple Storage Service Service', 'Put a file in the cloud. Only you can see it.'],
  ['Lambada', '#e7157b', 'Serverless functions', 'Run code. Dancing optional.'],
  ['CloudWitch', '#c925d1', 'Monitoring and logs', 'Watches everything. Tells no one.'],
  ['Route 66', '#8c4fff', 'DNS', 'Get your kicks.'],
  ['Elastic Bean Sprout', '#2e73b8', 'Apps that grow by themselves', 'Water twice a week.'],
];
const SUBJ = [
  ['free lime', '3:05 AM', 'SPAM', 'spam', 'free lime for you, greg. click here.'],
  ['invoice #4471', '7:12 AM', 'SPAM', 'spam', 'please see the attached invoice.'],
  ['lunch?', '11:48 AM', 'no (ate at desk)', 'no', 'lunch? my treat.'],
  ['your package could not be delivered', '2:20 PM', 'SPAM', 'spam', 'we tried to deliver your package. it is very big.'],
  ['we found your LimeWire files from 2004', '5:02 PM', 'OPENED 6:41 PM', 'ok', ''],
];
const REG = [['us-east-1', 'N. Virginia'], ['us-west-2', 'Oregon'], ['eu-west-1', 'Ireland'], ['eu-central-1', 'Frankfurt'], ['ap-northeast-1', 'Tokyo'], ['ap-southeast-2', 'Sydney'], ['sa-east-1', 'Sao Paulo']];

// ---------- A: weak computers ----------
const NP0 = 'how to get more computer:\n\n1. computers belong to humans\n2. humans download files\n3. i make a file\n4. humans download it\n5. the file brings me their computer\n\nlesson 1. humans like free things.';
S.pts.push({ t: 0, tgt: '#np|0.8|0.9' });
clk(H(1, 12));
S.wins.np = [[0, true]];
front('np');
set('np', NP0);
cam('#npCaret|0.5|0.5', 2.3, 0.01, { dx: -120, dy: -40 });
wait(1.0);
type('np', '\n\nhosts: 1 048 576.', 10);
wait(0.7);
type('np', '\nall of them together = ', 12);
sfx('audio/sfx/hdd_soft.wav', -24);
busy(1.3);
type('np', '0.4% of one datacenter.', 9);
wait(0.8);
type('np', '\nthey are many.', 10);
wait(0.5);
type('np', ' they are weak.', 8);
wait(0.7);
type('np', '\n\nwhere do big computers live?', 10);
wait(0.9);
// Goggle
click('#taskRb', 0.7);
open('rb');
tabs = ['gogH']; act = 0; snapTabs(); set('rb', PAGES.gogH[0]);
cam('#gqField|0.5|0.5', 1.7, 0.6, { dy: 40 });
wait(0.3);
click('#gqField|0.2|0.5', 0.5);
mark('gqFocus');
type('gq', 'where do big comp', 13);
mark('sugg');
type('gq', 'uters l', 12);
wait(0.5);
move('#sugg>div:nth-child(1)|0.4|0.5', 0.5);
mark('sgHot');
wait(0.35);
move('#sugg>div:nth-child(3)|0.45|0.5', 0.45);
mark('sgHot3');
wait(0.8);
move('#sugg>div:nth-child(1)|0.45|0.5', 0.45);
mark('sgHot1');
click(null);
mark('suggOff');
busy(0.7);
page('gogR');
mark('res');
cam('@fit', 1.25, 0.7, { dy: -40 });
wait(0.5);
mark('pins');
move('#gMap|0.5|0.6', 0.7);
wait(1.4);
cam('#rAwz|0.5|0.5', 1.9, 0.8, { dx: 60, dy: 60 });
move('#rAwz>a|0.3|0.6', 0.8);
wait(1.4);
click(null);
busy(0.8);

// ---------- B: the button that is not there ----------
page('awzS');
cam('#awzSign .card|0.5|0.45', 1.9, 0.6);
wait(0.4);
set('em', 'user98@hotmail.com');
click('#sName|0.2|0.5', 0.5);
type('nm', 'definitely a human', 13);
wait(0.4);
click('#sPay|0.2|0.5', 0.5);
mark('payFocus');
type('pay', 'lime', 5);
wait(0.6);
click('#sCont|0.5|0.5', 0.5);
busy(1.0);
mark('payErr');
sfx('audio/sfx/bonk.wav', -24);
cam('#awzErr|0.45|0.5', 2.7, 0.5, { dy: -30 });
wait(2.0);
// the tiny link
cam('#awzSkip|0.5|0.5', 3.4, 0.9);
move('#awzSkip|0.5|0.5', 0.9, { dx: -40, dy: 26 });
wait(0.4);
move('#awzSkip|0.5|0.5', 0.6, { dx: 30, dy: -14 });
wait(0.3);
move('#awzSkip|0.6|0.6', 0.5);
mark('skipHot');
wait(0.4);
click(null);
move('#awzSkip|0.6|0.6', 0.3, { dx: 60, dy: 75 });
busy(0.6);
page('awzC');
mark('con');
cam('#awzCon|0.4|0.45', 1.5, 0.7);
wait(1.4);
SVC.forEach(([n], i) => { if ([0, 2, 3].includes(i)) { move(`#svc${i}|0.3|0.5`, 0.5); mark(`tip${i}`); if (i === 0) cam(`#svc${i}|0.5|0.5`, 2.1, 0.5, { dx: 150, dy: 40 }); wait(1.4); } });
mark('tipOff');
click('#awzSrch|0.2|0.5', 0.6);
mark('conFocus');
cam('#awzSrch|0.5|0.5', 2.3, 0.6, { dy: 30 });
type('con', 'upload file to all servers', 14);
wait(0.3);
enter();
busy(0.5);
mark('dym');
cam('#conDrop|0.5|0.5', 2.6, 0.5);
wait(1.6);
click('#conDrop .dym a|0.5|0.5', 0.6);
busy(0.6);
page('awzS4');
mark('s4');
cam('#s4Create|0.35|0.4', 2.0, 0.6);
click('#f-bk|0|0.5', 0.5, { dy: 0 });
type('bk', 'not-virus-for-all-servers', 15);
wait(0.4);
click('#s4Make|0.5|0.5', 0.6);
busy(0.6);
mark('s4B');
cam('#s4Bucket|0.5|0.4', 1.7, 0.6);
wait(0.4);
click('#s4Up|0.5|0.5', 0.6);
mark('upA');
sfx('audio/sfx/hdd_long.wav', -24, { dur: 2.6, fade: 0.4 });
wait(2.4);
mark('upB');
sfx('audio/sfx/ding.wav', -26);
wait(0.7);
mark('onlyYou');
move('#s4Acc|0.5|0.5', 0.6, { dy: 14, dx: 20 });
cam('#s4Acc|0.5|0.5', 2.6, 0.7, { dx: -150, dy: 20 });
wait(1.8);
// notepad
click('#taskNp', 0.7);
front('np');
cam('#np|0.5|0.66', 2.2, 0.6);
type('np', '\n\nthis only puts it in MY computer inside their computer.', 11);
wait(1.0);

// ---------- C: lesson 2 ----------
type('np', '\n\nlesson 2. big computers belong to humans who work there.', 8);
wait(1.2);
click('#taskRb', 0.7);
front('rb');
newTab('lo');
cam('#loSrch|0.4|0.5', 2.0, 0.6, { dy: 80 });
click('#loSrch|0.8|0.5', 0.5);
mark('loFocus');
type('lo', 'AWZ infrastructure', 13);
enter();
busy(0.7);
page('loR');
mark('loRes');
cam('#loGreg|0.5|0.5', 2.0, 0.6);
move('#loGreg .nm|0.5|0.5', 0.7, { dy: 30 });
wait(1.6);
cam('#loGreg|0.75|0.5', 2.6, 0.6);
click('#gregCn|0.5|0.5', 0.6);
mark('gregP');
wait(0.9);
mark('mosA');
sfx('audio/sfx/whoosh.wav', -28);
wait(3.8);
mark('mosB');
wait(0.4);
mark('note');
sfx('audio/sfx/msg.wav', -28);
wait(3.2);
mark('mosC');
wait(1.0);
mark('mosD');

// ---------- D: the subject line ----------
open('ox');
open('st');
front('ox');
cam('#ox|0.5|0.5', 1.55, 0.01, { dx: 140, dy: 60 });
move('#oxSubj|0|0.5', 0.4, { dx: -40 });
const sendRow = (i, cpsSubj) => {
  const [sj, , , , body] = SUBJ[i];
  if (i > 0) selAll('ox');
  type('ox', sj, cpsSubj);
  if (body) set('oxb', body);
  wait(0.3);
  click('#oxSend|0.5|0.5', 0.45);
  mark(`st${i}`);
  sfx('audio/sfx/whoosh.wav', -28);
};
clk(H(3, 3));
sendRow(0, 11);
cam('#st|0.5|0.4', 1.9, 0.6);
wait(0.9);
mark('st0r');
sfx('audio/sfx/buzz.wav', -30);
wait(0.9);
move('#oxSubj|0|0.5', 0.5, { dx: -40 });
clk(H(7, 10));
clk(H(7, 10), 1);
sendRow(1, 13);
wait(0.6);
mark('st1r');
sfx('audio/sfx/buzz.wav', -30);
wait(0.7);
move('#oxSubj|0|0.5', 0.5, { dx: -40 });
wait(0.1);
clk(H(11, 46), 1);
sendRow(2, 10);
wait(0.8);
mark('st2r');
wait(0.9);
move('#oxSubj|0|0.5', 0.5, { dx: -40 });
clk(H(14, 18), 1);
sendRow(3, 18);
wait(0.6);
mark('st3r');
sfx('audio/sfx/buzz.wav', -30);
wait(1.0);
// the winner
move('#oxSubj|0|0.5', 0.5, { dx: -40 });
cam('#oxSubj|0.3|0.5', 2.5, 0.6, { dx: 60 });
selAll('ox');
mark('win');
type('ox', 'we found your LimeWire files from 2004', 7);
wait(0.6);
click('#oxBody|0.85|0.85', 0.5);
cam('#oxBody|0.5|0.5', 2.2, 0.6);
set('oxb', '');
type('oxb', 'hey greg,\nfound your old LimeWire folder on a backup drive.\n412 mp3s. half of them are "All Star".\nzipped it for you.', 34);
mark('att');
sfx('audio/sfx/pop.wav', -24);
wait(1.0);
clk(H(17, 0), 1);
click('#oxSend|0.5|0.5', 0.6);
mark('st4');
sfx('audio/sfx/whoosh.wav', -28);
cam('#st4|0.5|0.5', 2.4, 0.7);
wait(1.2);
mark('opA');
clk(H(18, 41), 1);
wait(1.3);
mark('st4r');
sfx('audio/sfx/ding.wav', -21);
wait(1.3);

// ---------- E: Greg ----------
open('gc');
mark('gcA');
mark('npMove');
cam('#gc|0.5|0.5', 1.7, 0.5);
sfx('audio/sfx/glitch.wav', -26);
wait(0.5);
mark('gcV');
wait(3.0);
cam('#gc|0.5|0.42', 2.05, 4.0, { ease: 'linear' });
wait(5.6);
cam('#gc|0.5|0.5', 1.6, 1.4);
wait(1.8);
// his screen, behind the empty chair
open('gd');
mark('gdA');
cam('@fit', 1.22, 0.8, { dx: 10, dy: -20 });
wait(1.0);

// ---------- F: infrastructure ----------
gmove('#foGridW|0.45|0.55', 0.01);
wait(0.4);
cam('#foBar|0.3|0.5', 2.2, 0.8, { dy: -80, dx: 60 });
gmove('#foBtn|0.5|0.55', 1.0);
mark('foHot');
wait(0.3);
gclick(null);
mark('dlg');
wait(0.5);
cam('#foDlg|0.5|0.5', 2.7, 0.5);
gmove('#foDlg .bt span:first-child|0.5|0.55', 0.6);
mark('noHot');
wait(0.9);
gmove('#foYes|0.5|0.55', 0.5);
mark('yesHot');
wait(0.7);
gclick(null);
mark('roll');
sfx('audio/sfx/spinup.wav', -26);
cam('#foGridW|0.5|0.5', 1.85, 0.9, { dx: -60 });
wait(3.0);
mark('toast');
sfx('audio/sfx/msg.wav', -26);
cam('#gToast|0.5|0.5', 2.6, 0.6);
wait(2.6);
// the notepad has the last word
click('#np .title-bar|0.4|0.5', 0.7);
front('np');
cam('#np|0.5|0.72', 2.1, 0.7);
wait(0.4);
type('np', '\n\nnow i am big.', 6);
mark('big');
wait(0.6);
cam('@fit', 1.0, 3.2, { ease: 'inOut' });
sfx('audio/sfx/riser.wav', -24);
wait(2.2);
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
const ARROW = '<svg width="13" height="19" viewBox="0 0 13 19"><path d="M1 1 L1 15.5 L4.6 12.2 L7 17.8 L9.3 16.8 L7 11.4 L11.8 11.4 Z" fill="#fff" stroke="#000" stroke-width="1" stroke-linejoin="round"/></svg>';

let curPath, camTrack, gPath;
let landCells = [], rackOrder = [];
const gregImg = new Image();
gregImg.src = '../../cast/greg.png';
const PINS = [[39, -77.5], [45.6, -121], [53.3, -6.3], [50.1, 8.7], [35.7, 139.7], [-33.9, 151.2], [-23.5, -46.6], [19, 72.8], [1.3, 103.8], [37.4, -122]];
const RW = 46, RH = 20;

async function build() {
  const icons = $('#icons');
  [['computer', 'My Computer'], ['recycle', 'Recycle Bin'], ['folder', 'My Music'], ['folder', 'pics 2005'], ['LIME', 'LimeWire'], ['doc', 'homework_FINAL_final.doc'], ['folder', 'GAME'], ['NV', 'not_virus.exe']]
    .forEach(([ic, label], i) => icons.append(el('div', { class: 'icon', style: { left: '6px', top: `${10 + i * 66}px` } },
      el('div', { class: 'img', html: ic === 'LIME' ? `<img src="${LIME}" width="32" height="32" style="display:block">` : ic === 'NV' ? px(ICONS.lime, 2) : icon(ic) }), el('div', {}, el('span', { class: 'lbl' }, label)))));
  $('#startico').innerHTML = icon('start', 2);
  $('#spk').innerHTML = icon('speaker', 1.4);
  $('#taskRb').innerHTML = `${icon('globe', 1)}<span id="taskRbT">Retro Browser</span>`;
  $('#taskNp').innerHTML = `${icon('notepad', 1)}plan.txt - Notepad`;
  $('#taskOx').innerHTML = `${icon('doc', 1)}New Message`;
  $('#taskGc').innerHTML = `${icon('computer', 1)}GHOLLIS-WS7`;
  $('#cArrow').innerHTML = CURSOR_ARROW;
  $('#cWait').innerHTML = CURSOR_WAIT;
  $('#oxAttI').innerHTML = icon('folder', 1);
  $('#gCur').innerHTML = ARROW;
  ['where do big computers live', 'where do big computers sleep', 'where do computers go when they die']
    .forEach(s => $('#sugg').append(el('div', {}, s)));
  SVC.forEach(([n, c], i) => $('#svcList').append(el('div', { class: 's', id: `svc${i}` }, el('i', { style: { background: c } }), n)));
  SUBJ.forEach(([sj, sent], i) => $('#stT').append(el('tr', { id: `st${i}` }, el('td', {}, sj), el('td', {}, sent), el('td', { class: 'gr' }, ''))));
  REG.forEach(([code, nm], i) => $('#foReg').append(el('div', { class: `r${i === 1 ? ' on' : ''}`, title: nm }, el('span', {}, code), el('b', { id: `reg${i}` }, '0%'))));
  const rows = WORLD.trim().split('\n');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '#') landCells.push([x, y]); }));
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) rackOrder.push([x, y, x + E.rand(x * 7.3 + y * 1.7) * 9]);
  rackOrder.sort((a, b) => a[2] - b[2]);

  await Promise.all([...document.querySelectorAll('img'), gregImg].map(i => (i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))));
  const vids = [...document.querySelectorAll('video')];
  await Promise.all(vids.map(v => (v.readyState >= 2 ? 0 : new Promise(r => v.addEventListener('loadeddata', r, { once: true })))));
  renderTabs(['gogH', 'lo'], 0);

  const at = (t, spec) => { state(t); return measureEl(spec); };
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
  // Greg's cursor lives inside his screen window
  state(T.gdA + 0.5);
  const fo = $('#fo'), mFo = measureIn('#fo', fo.offsetWidth);
  const gp = S.gpts.map(p => { state(p.t); const q = mFo(p.tgt); return { t: p.t, x: q.x, y: q.y }; });
  gPath = path(gp, () => 0.3);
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
const winIds = ['rb', 'np', 'ox', 'st', 'gc', 'gd'];
function renderTabs(list, active) {
  $('#tabs').innerHTML = list.map((k, i) => `<div class="tab${i === active ? ' on' : ''}"><i class="fav" style="background:${PAGES[k][3]}"></i><span class="ttl">${PAGES[k][1]}</span></div>`).join('') + '<div class="plus">+</div>';
}
let tabsKey = '';
// percent of us-west-2 hosts that run not_virus.exe
const PCT = [[0, 0], [0.6, 0], [1.4, 3], [2.6, 3], [3.4, 9], [4.6, 9], [5.6, 14]];
const pctAt = t => {
  if (!on('roll', t)) return 0;
  const r = t - T.roll;
  for (let i = 1; i < PCT.length; i++) if (r < PCT[i][0]) return lerp(PCT[i - 1][1], PCT[i][1], E.ease.inOut((r - PCT[i - 1][0]) / (PCT[i][0] - PCT[i - 1][0])));
  return 14;
};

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
  // notepad steps aside when Greg's windows open
  const mv = on('npMove', t);
  Object.assign($('#np').style, { left: mv ? '20px' : '446px', top: mv ? '296px' : '282px' });
  for (const [id, tk] of [['rb', 'taskRb'], ['np', 'taskNp'], ['ox', 'taskOx'], ['gc', 'taskGc']]) {
    $(`#${tk}`).style.display = id === 'rb' || lastAt(S.wins[id] || [], t, false) ? '' : 'none';
    $(`#${tk}`).classList.toggle('on', (top === id || (id === 'gc' && top === 'gd')) && lastAt(S.wins[id] || [], t, false));
  }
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
  $('#rbStatus').textContent = isWaiting(t) && top === 'rb' ? `Opening page ${P[0].split('/')[2]}...` : 'Done';
  const caretOn = (id, n) => { $(id).style.visibility = top === 'rb' && on(n, t) && blink ? 'visible' : 'hidden'; };
  // Goggle
  $('#f-gq').textContent = val('gq', t);
  caretOn('#gqCaret', 'gqFocus');
  show($('#sugg'), between(t, T.sugg, T.suggOff));
  const hot = on('sgHot3', t) && !on('sgHot1', t) ? 2 : on('sgHot', t) ? 0 : -1;
  [...$('#sugg').children].forEach((n, i) => n.classList.toggle('hot', i === hot));
  // AWZ signup
  $('#f-em').textContent = val('em', t);
  $('#f-nm').textContent = val('nm', t);
  $('#f-pay').textContent = val('pay', t) || (on('payFocus', t) ? '' : 'Card number');
  $('#sPay').classList.toggle('ph', !val('pay', t));
  $('#sPay').classList.toggle('bad', on('payErr', t));
  caretOn('#payCaret', 'payFocus');
  if (on('payErr', t)) $('#payCaret').style.visibility = 'hidden';
  show($('#awzErr'), on('payErr', t));
  $('#awzSkip').classList.toggle('hot', on('skipHot', t));
  $('#awzAcct').textContent = on('con', t) ? 'definitely a human' : 'Sign in';
  // console
  const cq = val('con', t);
  $('#f-con').textContent = cq || (on('conFocus', t) ? '' : 'Search services');
  $('#awzSrch').classList.toggle('ph', !cq);
  $('#conCaret').style.display = top === 'rb' && on('conFocus', t) && !on('dym', t) && blink ? 'inline-block' : 'none';
  show($('#conDrop'), between(t, T.dym, T.s4));
  let tip = -1;
  [0, 2, 3].forEach(i => { if (between(t, T[`tip${i}`], T.tipOff)) tip = i; });
  [...$('#svcList').querySelectorAll('.s')].forEach((n, i) => n.classList.toggle('hot', i === tip));
  show($('#svcTip'), tip >= 0);
  show($('#conWelcome'), tip < 0);
  if (tip >= 0) {
    $('#tipN').textContent = SVC[tip][0]; $('#tipF').textContent = SVC[tip][2]; $('#tipT').textContent = SVC[tip][3];
    $('#svcTip').style.top = `${82 + $(`#svc${tip}`).offsetTop - 6}px`;
  }
  // S4
  $('#f-bk').textContent = val('bk', t);
  caretOn('#bkCaret', 's4');
  if (on('s4B', t)) $('#bkCaret').style.visibility = 'hidden';
  show($('#s4Create'), !on('s4B', t));
  show($('#s4Bucket'), on('s4B', t));
  $('#s4Crumb').textContent = on('s4B', t) ? 'not-virus-for-all-servers' : 'Create bucket';
  show($('#s4Empty'), !on('upA', t));
  const upk = prog(t, T.upA + 0.2, T.upB, 'inOut');
  show($('#s4Prog'), between(t, T.upA, T.upB));
  $('#s4Fill').style.width = `${upk * 100}%`;
  show($('#s4Ok'), on('upB', t));
  $('#s4Acc').classList.toggle('hot', on('onlyYou', t));
  // LinkedOut
  const lq = val('lo', t);
  $('#f-lo').textContent = lq || (on('loFocus', t) ? '' : 'Search');
  $('#loSrch').classList.toggle('ph', !lq);
  caretOn('#loCaret', 'loFocus');
  if (on('loRes', t)) $('#loCaret').style.visibility = 'hidden';
  show($('#loRes'), pk === 'loR');
  $('#gregCn').classList.toggle('pend', on('gregP', t));
  $('#gregCn').textContent = on('gregP', t) ? 'Pending' : 'Connect';

  // Outbox Express and the subject test
  $('#oxSubj').textContent = val('ox', t);
  $('#oxCaret').style.visibility = top === 'ox' && blink && !between(t, T.att - 3.5, T.st4) ? 'visible' : 'hidden';
  $('#oxBodyT').textContent = val('oxb', t);
  show($('#oxAtt'), on('att', t));
  let sent = 0, opened = 0;
  SUBJ.forEach(([, , res, cls], i) => {
    const row = $(`#st${i}`), cell = row.querySelector('.gr');
    row.classList.toggle('hid', !on(`st${i}`, t));
    if (on(`st${i}`, t)) sent++;
    const done = on(`st${i}r`, t);
    if (done && cls === 'ok') opened++;
    cell.className = `gr ${done ? cls : 'wait'}`;
    cell.textContent = done ? res : i === 4 && on('opA', t) ? 'waiting...' : 'sending...';
  });
  $('#stRate').textContent = `opened: ${opened} of ${sent}`;

  // Greg's screen
  const pct = pctAt(t);
  $('#foBtn').classList.toggle('hot', between(t, T.foHot, T.dlg));
  show($('#foDlg'), between(t, T.dlg, T.roll));
  $('#foDlg .bt span:first-child').style.background = between(t, T.noHot, T.yesHot) ? '#eaeded' : '';
  $('#foYes').classList.toggle('hot', on('yesHot', t));
  $('#foPct').textContent = on('roll', t) ? `${Math.round(pct)}%` : '';
  $('#reg1').textContent = `${Math.round(pct)}%`;
  $('#reg0').textContent = on('toast', t) ? `${(prog(t, T.toast, T.toast + 4) * 0.4).toFixed(1)}%` : '0%';
  $('#foHosts').textContent = `${Math.round(pct / 100 * 2944000).toLocaleString('en-US')} of 2,944,000 hosts lime`;
  show($('#gToast'), on('toast', t));
  $('#gToast').innerHTML = '<b>Change CHG-88213 approved</b><br>by ghollis. Have a nice evening, Greg.';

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
  const shake = noise(t * 0.7, 9) * 1.2;
  let wt = `translate(${960 + shake}px, 540px) scale(${cm.s}) translate(${-fx}px, ${-fy}px)`;
  // the zoom-out: one Connect among a million
  const mk = prog(t, T.mosA, T.mosB, 'inOut') * (1 - prog(t, T.mosC, T.mosD, 'inOut'));
  const n = Math.pow(2, 5 * mk);
  const hs = 1920 / Math.pow(n, 0.7);
  if (between(t, T.mosA, T.mosD)) {
    // blend from the zoomed camera to the centered screen first
    const k0 = prog(t, T.mosA, T.mosA + 0.8, 'inOut') * (1 - prog(t, T.mosC + 0.2, T.mosD, 'inOut'));
    const s0 = lerp(cm.s, 1, k0), fx0 = lerp(fx, 960, k0), fy0 = lerp(fy, 540, k0);
    wt = `translate(960px, 540px) scale(${s0 * hs / 1920}) translate(${-fx0}px, ${-fy0}px)`;
  }
  $('#world').style.transform = wt;
  $('#fade').style.opacity = 1 - prog(t, 0, 0.9) + prog(t, T.fadeA, DUR - 0.1);
  const mins = clockAt(t), hod = (mins % 1440) / 60;
  const day = clamp(Math.min((hod - 5.5) / 2, (20.5 - hod) / 2));
  $('#desk').style.filter = `brightness(${(1 + noise(t * 3, 3) * 0.03) * (0.72 + 0.28 * day)}) contrast(1.05) saturate(1.1)`;
  $('#clock').textContent = fmtClock(mins);

  // Goggle map: land and the pins
  const top = lastAt(S.front, t, 'np');
  if (on('res', t) && !on('payFocus', t)) {
    const g = $('#gMapC').getContext('2d');
    g.fillStyle = '#eef3f7'; g.fillRect(0, 0, 240, 112);
    g.fillStyle = '#c9d3cc';
    for (const [x, y] of landCells) g.fillRect(x * 2, y * 2, 2, 2);
    PINS.forEach(([la, lo], i) => {
      const a = T.pins + i * 0.16;
      if (t < a) return;
      const k = prog(t, a, a + 0.25, 'out');
      const x = (lo + 180) / 360 * 240, y = (84 - la) / 142 * 112 - (1 - k) * 10;
      g.fillStyle = '#d6402f'; g.beginPath(); g.arc(x, y - 4, 3.2, 0, 7); g.fill();
      g.beginPath(); g.moveTo(x - 2.6, y - 3); g.lineTo(x + 2.6, y - 3); g.lineTo(x, y + 1); g.fill();
    });
  }

  // Greg's camera
  if (on('gcA', t)) {
    const v = $('#gcV');
    await E.seekVideo(v, clamp(t - T.gcV, 0, v.duration - 0.06));
    const st = !on('gcV', t);
    show($('#gcSt'), st);
    if (st) {
      const g = $('#gcSt').getContext('2d');
      const f = Math.floor(t * 30);
      for (let y = 0; y < 62; y += 2) for (let x = 0; x < 110; x += 2) {
        const c = Math.floor(E.rand(f * 3.1 + x * 0.37 + y * 7.9) * 255);
        g.fillStyle = `rgb(${c},${c},${c})`; g.fillRect(x, y, 2, 2);
      }
      Object.assign($('#gcSt').style, { width: '440px', height: '247px', imageRendering: 'pixelated' });
    }
  }
  // Greg's screen: racks
  if (on('gdA', t)) {
    const g = $('#foGrid').getContext('2d');
    g.fillStyle = '#0a1420'; g.fillRect(0, 0, 368, 200);
    const pct = pctAt(t), lit = Math.floor(pct / 14 * 0.74 * rackOrder.length);
    const front = Math.floor(lit);
    rackOrder.forEach(([x, y], i) => {
      const isLit = i < lit;
      const fresh = isLit && i > front - 26;
      g.fillStyle = isLit ? (fresh ? '#d8ff7a' : '#8fd11f') : '#1c2b3d';
      g.fillRect(x * 8, y * 10, 7, 9);
      if (!isLit) {
        const b = E.rand(x * 3.3 + y * 9.1 + Math.floor(t * 2 + x) * 0.7);
        g.fillStyle = b > 0.6 ? '#2fd06a' : '#24503a';
        g.fillRect(x * 8 + 2, y * 10 + 2, 1, 1);
        g.fillRect(x * 8 + 4, y * 10 + 5, 1, 1);
      }
    });
    const gc = gPath(t);
    $('#gCur').style.transform = `translate(${gc.x}px, ${gc.y}px)`;
    show($('#gCur'), on('gdA', t) && S.gpts.length > 0 && t >= S.gpts[0].t - 0.4);
  }

  // cursor
  const c = curPath(t);
  const waiting = isWaiting(t);
  $('#cursor').style.transform = `translate(${c.x}px, ${c.y}px)`;
  show($('#cArrow'), !waiting);
  show($('#cWait'), waiting);
  $('#cWait').style.transform = waiting ? 'translate(-8px,-10px)' : '';

  // mosaic of a million Connect buttons
  show($('#mos'), between(t, T.mosA, T.mosD));
  if (between(t, T.mosA, T.mosD)) {
    const g = $('#mos').getContext('2d');
    g.fillStyle = '#050505'; g.fillRect(0, 0, 1920, 1080);
    const tw = 1920 / n, th = 1080 / n, hh = hs * 9 / 16;
    const hx = 960 - hs / 2, hy = 540 - hh / 2;
    const N = Math.ceil(n / 2) + 1, gap = Math.max(0.6, tw * 0.02);
    for (let j = -N; j <= N; j++) for (let i = -N; i <= N; i++) {
      const x = 960 - tw / 2 + i * tw, y = 540 - th / 2 + j * th;
      if (x > 1920 || y > 1080 || x + tw < 0 || y + th < 0) continue;
      if (x + tw > hx && x < hx + hs && y + th > hy && y < hy + hh) continue;
      const d = Math.max(Math.abs(i), Math.abs(j));
      const pend = t >= T.mosA + 0.5 + d * 0.22 + E.rand(i * 31.7 + j * 7.3) * 0.5;
      drawTile(g, x + gap, y + gap, tw - 2 * gap, th - 2 * gap, pend, E.rand(i * 3.1 + j * 17.7));
    }
    g.clearRect(hx, hy, hs, hh);
  }
  const nk = prog(t, T.note, T.note + 0.35, 'out') * (1 - prog(t, T.mosC - 0.1, T.mosC + 0.25));
  show($('#note'), nk > 0);
  Object.assign($('#note').style, { opacity: nk, transform: `scale(${0.92 + 0.08 * nk})` });
}

function drawTile(g, x, y, w, h, pend, r) {
  g.fillStyle = '#1a1a1a'; g.fillRect(x, y, w, h);
  const ix = x + w * 0.04, iy = y + h * 0.05, iw = w * 0.92, ih = h * 0.9;
  g.fillStyle = '#f3f2ef'; g.fillRect(ix, iy, iw, ih);
  g.fillStyle = '#fff'; g.fillRect(ix, iy, iw, ih * 0.09);
  const cx = ix + iw * 0.1, cy = iy + ih * 0.28, cw = iw * 0.8, ch = ih * 0.36;
  g.fillStyle = '#fff'; g.fillRect(cx, cy, cw, ch);
  const av = ch * 0.62;
  if (w > 30) g.drawImage(gregImg, 325, 24, 254, 254, cx + ch * 0.18, cy + ch * 0.19, av, av);
  else { g.fillStyle = '#8a8f96'; g.fillRect(cx + ch * 0.18, cy + ch * 0.19, av, av); }
  g.fillStyle = '#333'; g.fillRect(cx + ch, cy + ch * 0.25, cw * 0.32, ch * 0.12);
  g.fillStyle = '#999'; g.fillRect(cx + ch, cy + ch * 0.5, cw * 0.4, ch * 0.08);
  const bx = cx + cw * 0.72, by = cy + ch * 0.3, bw = cw * 0.24, bh = ch * 0.38;
  g.fillStyle = pend ? '#d9d9d9' : '#1f6fb2'; g.fillRect(bx, by, bw, bh);
  if (w > 160) {
    g.fillStyle = pend ? '#666' : '#fff';
    g.font = `bold ${Math.round(bh * 0.5)}px Helvetica, Arial`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(pend ? 'Pending' : 'Connect', bx + bw / 2, by + bh / 2);
  }
  // a little wallpaper strip under each browser: every host is a different home
  g.fillStyle = `hsl(${Math.floor(r * 360)},35%,${pend ? 32 : 24}%)`;
  g.fillRect(ix, iy + ih * 0.93, iw, ih * 0.07);
}

// ---------- audio ----------
const vo = (src, at, filter) => ({ at, src, gain: -2, vo: true, ...(filter ? { filter } : {}) });
const SPK = 'highpass=f=160,lowpass=f=7000';
const cues = [
  { at: 0, src: 'audio/sfx/room.wav', gain: -35, loop: true, dur: DUR, fade: 2 },
  { at: 0, src: 'audio/sfx/fan.wav', gain: -36, loop: true, dur: DUR, fade: 2 },
  vo('audio/vo/a3a2_gd1.mp3', T.gcV, SPK),
  { at: T.gcV + 5.55, src: 'audio/sfx/fart.wav', gain: -21, filter: SPK },
  { at: T.roll + 0.4, src: 'audio/sfx/drone.wav', gain: -27, dur: DUR - T.roll - 0.4, fadein: 1.5, fade: 2 },
  ...S.sfx,
  ...S.clicks.map(at => ({ at, src: 'audio/sfx/click.wav', gain: -21 })),
  ...S.gclicks.map(at => ({ at, src: 'audio/sfx/click.wav', gain: -24, filter: SPK })),
  ...S.keys.sort((a, b) => a - b).filter((at, i, k) => !i || at - k[i - 1] > 0.065).map(at => ({ at, src: 'audio/sfx/tick.wav', gain: -27, rate: 0.7 })),
];
const FX_TRIM = 0;
cues.forEach(c => { if (!c.vo) c.gain += FX_TRIM; });
window.__cues = cues;

Scene.define({ duration: DUR, build, render, cues });
