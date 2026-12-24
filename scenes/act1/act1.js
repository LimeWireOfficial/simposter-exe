// ACT 1 "LOADING": the PC finishes booting, Danny goes live and digs through 2006 (messenger,
// photos, a webcam clip, fake mp3s), LimeWire 4.12 sticks at 67%, simposter.exe freezes it,
// he leaves for dinner and the cursor starts moving by itself.
const { $, el, prog, track, typer, typerKeyTimes, path, noise, lerp, clamp, between } = E;

// stream clips (gen/act1/p1..p5.mp4) and the 2005 webcam clip start at these act times
const PIP = [3.4, 18.4, 37.5, 49.5, 64.5];
const PIP_LEN = [15, 15, 12, 15, 15];
const W = 33.5;
// everything after the stream is the old cut, stretched in: old act time -> new act time
const R = o => (o < 53 ? 79.3 + (o - 45.3) * (5.2 / 7.7) : o + 31.5);
const DUR = R(101);
const P = {}; // measured desktop coordinates of click targets
const LIME = '../../ref/limewire/LimeWire.png';

// ---------- static DOM ----------
const ICONS_ON_DESK = [
  ['computer', 'My Computer'], ['recycle', 'Recycle Bin'], ['folder', 'My Music'], ['folder', 'pics 2005'],
  ['LIME', 'LimeWire'], ['doc', 'homework_FINAL_final.doc'],
];
const MUSIC = [
  ['exe', 'linkin_park_numb.mp3.exe', '1.2 MB'],
  ['music', 'eminem_lose_yourself_REAL.mp3', '3.9 MB'],
  ['exe', 'shrek_full_movie.avi.exe', '44 KB'],
];
const COMMENTS = [
  [5.4, 'mike_t', 'danny is ALIVE'], [9.2, 'jenny.k', 'brb lol'], [14.4, 'kev_cursed', 'she waited 20 years'],
  [19.6, 'mike_t', 'THE HAIR BRO'], [21.3, 'jenny.k', 'frosted tips era'], [25.6, 'tashareyes', 'DELETE THAT'],
  [29.2, 'kev_cursed', 'MARCO'], [35.2, 'jenny.k', 'so famous lmao'], [44.6, 'mike_t', 'thats a virus danny'],
  [47.2, 'kev_cursed', '44 KB shrek lmao'], [51.0, 'kev_cursed', 'OPEN LIMEWIRE'],
  [56.0, 'dad_of_3', 'my dial up is screaming just watching this'], [59.6, 'kev_cursed', 'six seven'],
  [61.2, 'jenny.k', '67 lmaooo'], [65.8, 'kev_cursed', 'wtf is simposter'], [67.3, 'mike_t', 'dont click it'],
  [68.5, 'jenny.k', 'click it'], [71.0, 'kev_cursed', 'rip'], [75.6, 'mike_t', 'noooo stay'],
  [77.9, 'tashareyes', 'dinner is cold danny'],
];
const PHOTOS = [['photo1', 'IMG_0012.JPG'], ['photo2', 'IMG_0047.JPG'], ['photo3', 'IMG_0103.JPG']];

const limeImg = s => `<img src="${LIME}" width="${s}" height="${s}" style="display:block">`;
const ti = c => `<i class="ti" style="background:${c}"></i>`;

function lwWindow() {
  const hdr = cols => `<div class="hdr">${cols.map(([n, w]) => `<span style="width:${w}px">${n}</span>`).join('')}</div>`;
  return `
  <div class="title-bar"><div class="title-bar-text">${limeImg(14)}<span data-t>LimeWire: Enabling Open Information Sharing</span></div>
    <div class="title-bar-controls"><button aria-label="Minimize"></button><button aria-label="Maximize"></button><button aria-label="Close"></button></div></div>
  <div class="menubar"><span>File</span><span>View</span><span>Navigation</span><span>Resources</span><span>Tools</span><span>Help</span></div>
  <div class="window-body">
    <div class="tabs">
      <div class="tab on"><svg width="16" height="16"><circle cx="6" cy="6" r="4.5" fill="#cfe6ff" stroke="#2b5a9a" stroke-width="2"/><path d="M9 9l5 5" stroke="#8a5a1a" stroke-width="3"/></svg>Search</div>
      <div class="tab"><svg width="18" height="16"><rect x="1" y="1" width="16" height="11" fill="#3b78d8" stroke="#333"/><rect x="6" y="12" width="6" height="3" fill="#777"/></svg>Monitor</div>
      <div class="tab"><svg width="18" height="16"><path d="M1 3h6l2 2h8v10H1z" fill="#f3d27a" stroke="#9a7a2a"/></svg>Library</div>
      <div class="brand">${limeImg(22)}LimeWire</div>
    </div>
    <div class="main">
      <div class="left">
        <div>Select Search Type:</div>
        <div class="types">
          <span class="on">${ti('#6bbf2a')}All Types</span><span>${ti('#9ab8e8')}Audio</span>
          <span>${ti('#3c8a3c')}Images</span><span>${ti('#7a5a3a')}Video</span>
          <span>${ti('#fff')}Documents</span><span>${ti('#c8c8c8')}Programs</span>
        </div>
        <div class="kw"><b>All Types</b>Filename<div class="inp"></div><span class="btn">Search</span></div>
        <div class="ltabs"><span class="on">Keyword</span><span>What's New</span></div>
      </div>
      <div class="right">
        <div class="grid" style="height:262px">
          ${hdr([['Quality', 48], ['#', 22], ['Lic...', 34], ['Name', 160], ['Type', 50], ['Size', 46], ['Speed', 50], ['Bitrate', 46]])}
          <div class="ad"><div class="h">The Most Advanced File Sharing Program on the Planet!</div>
            <div class="b"><div class="box"><b>LimeWire<br>PRO</b>${limeImg(20)}</div><div><div class="pro">LimeWire <em>PRO</em></div>
              <ul><li>Better search results</li><li>Turbo-Charged download speeds</li><li>Connections to more sources</li><li>Six months of free updates</li></ul></div></div>
            <div class="go">Go PRO</div></div>
        </div>
        <div class="acts"><span>Download</span><span>Browse Host</span><span>Stop Search</span></div>
        <div>Downloads</div>
        <div class="grid dl" style="height:84px">
          ${hdr([['Name', 150], ['Size', 50], ['Status', 110], ['Progress', 80], ['Speed', 50], ['Time', 50]])}
          <table><colgroup><col style="width:150px"><col style="width:50px"><col style="width:110px"><col style="width:80px"><col style="width:50px"><col></colgroup>
            <tr data-row><td><span data-ico style="vertical-align:-3px;margin-right:3px"></span>simposter.exe</td><td>12 KB</td><td>Complete</td><td><div class="pbar"></div></td><td></td><td></td></tr></table>
        </div>
        <div class="acts"><span>Clear</span><span>Resume</span><span>Pause</span><span>Launch</span><span>Explore</span><span>Clear Inactive</span></div>
      </div>
    </div>
    <div class="sbar">
      <span class="sig"><i style="height:4px"></i><i style="height:6px"></i><i style="height:8px"></i><i style="height:10px"></i><i style="height:13px"></i></span>
      <span class="pill">0</span><span>&#8595; 0 @ 0 KB/s</span><span>&#8593; 0 @ 0 KB/s</span>
      <span class="promo">For Turbo-Charged downloads get LimeWire PRO.</span>
    </div>
  </div>`;
}

// 5x7 bitmap font for the title card
const FONT = {
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
};

// ---------- timeline ----------
const T = {
  desk: 3.6, msgrOpen: 4.3, msgrClose: 16.4,
  picsOpen: 17.55, viewer: 18.35, photo2: 23.2, photo3: 27.4, viewerClose: 32.3,
  playerOpen: 33.25, playerClose: 42.3, picsClose: 42.6,
  musicOpen: 43.3, musicClose: 49.6,
  limeOpen: 50.35, splash: 51.4, stuck: 54.6, jump: 63.8, lwOpen: 64.3,
  rowClick: 67.9, dbl1: 69.2, dbl2: 69.35, freeze: 69.8, dragA: 70.8, dragB: 74.6,
  liveEnd: PIP[4] + 14.8, wipeA: R(53), wipeB: R(56), unfreeze: R(55.6), alive: R(56.3),
  startClick: R(66.4), programs: R(67.2), acc: R(67.95), npClick: R(69.0), npOpen: R(69.2),
  clockDbl: R(81.8), dtOpen: R(82.15), dtClose: R(86.45),
  flicker: R(92.6), title: R(93.6),
};

const TYPE_OPS = [
  { at: R(71.0), type: 'HELLO', cps: 2.6 },
  { at: R(74.0), type: '\n\n', cps: 9 },
  { at: R(74.7), type: 'HELLO?', cps: 3.6 },
  { at: R(77.0), type: '\n\n', cps: 9 },
  { at: R(77.6), type: 'IS SOMEBODY THERE', cps: 7 },
  { at: R(88.0), type: '\n\n', cps: 9 },
  { at: R(88.7), type: 'OH NO', cps: 2.8 },
];
const typed = typer(TYPE_OPS);

const DRAG = track([
  [0, { x: 0, y: 0 }], [0.4, { x: 120, y: 40 }], [0.8, { x: -50, y: 92 }], [1.2, { x: 138, y: 150 }],
  [1.6, { x: 12, y: 22 }], [2.0, { x: -60, y: 128 }], [2.4, { x: 96, y: -6 }], [2.8, { x: -30, y: 160 }],
  [3.2, { x: 64, y: 60 }], [3.8, { x: 30, y: 40 }],
].map(([k, v]) => [T.dragA + k, v]));
const dragAt = t => (t < T.dragA ? { x: 0, y: 0 } : DRAG(t));

let curPath, camTrack, clickTimes;

function clockText(t) {
  if (t < 30) return '4:41 PM';
  if (t < 52) return '4:42 PM';
  if (t < 70) return '4:43 PM';
  if (t < 80) return '4:44 PM';
  if (t < R(48.5)) return '4:45 PM';
  if (t < R(50.5)) return '4:46 PM';
  return '4:47 PM';
}

function measure(node, fx = 0.5, fy = 0.5) {
  const d = $('#desk').getBoundingClientRect(), r = node.getBoundingClientRect(), k = d.width / 800;
  return { x: (r.left - d.left + r.width * fx) / k, y: (r.top - d.top + r.height * fy) / k };
}

function buildPaths() {
  const at = (pt, t, ease, arc) => ({ t, x: pt.x, y: pt.y, ease, arc });
  const off = (pt, dx, dy) => ({ x: pt.x + dx, y: pt.y + dy });
  const rest = off(P.lwTitle, 30, 40);
  const center = { x: 400, y: 300 };
  const barRest = off(P.bar, 60, -28);
  const pts = [
    { t: 0, x: 400, y: 300 }, { t: 4.8, x: 400, y: 300 }, at({ x: 548, y: 262 }, 6.2), at({ x: 562, y: 270 }, 15.4, 'linear'),
    at(P.msgrClose, 16.15), at(P.msgrClose, 16.5),
    at(P.pics, 17.05), at(P.pics, 17.5), at(P.thumb0, 17.9), at(P.thumb0, 18.3),
    at(off(P.next, 30, 40), 19.4), at(off(P.next, 26, 36), 22.4, 'linear'), at(P.next, 22.9), at(P.next, 23.35),
    at(off(P.next, 34, 30), 24.2), at(off(P.next, 30, 34), 26.8, 'linear'), at(P.next, 27.2), at(P.next, 27.6),
    at(off(P.next, 40, 38), 28.4), at(off(P.next, 44, 34), 31.6, 'linear'), at(P.viewerClose, 32.1), at(P.viewerClose, 32.45),
    at(P.thumb3, 32.8), at(P.thumb3, 33.2), at(P.playerAside, 34.0), at(off(P.playerAside, 6, 4), 41.6, 'linear'),
    at(P.playerClose, 42.1), at(P.playerClose, 42.35), at(P.picsClose, 42.55), at(P.picsClose, 42.7),
    at(P.music, 42.95), at(P.music, 43.3), at(P.musicRow, 44.0), at(off(P.musicRow, 205, 62), 48.6),
    at(P.musicClose, 49.3), at(P.musicClose, 49.7),
    at(P.lime, 50.1), at(P.lime, 51.5), at(barRest, 52.6), at(barRest, 55.6),
    // circles around the progress bar are added in cursorAt()
    at(barRest, 63.9), at(off(P.row, 80, 40), 65.0), at(off(P.row, 6, 2), 65.9), at(P.row, 67.7, 'linear'), at(P.row, 69.6),
    at(P.lwTitle, T.dragA),
    // drag segment handled in cursorAt()
    at(rest, T.dragB), at(rest, T.alive),
  ];
  const ai = [
    at(off(rest, -1, 0), 56.36, 'snap'), at(off(rest, -1, 0), 56.6), at(off(rest, 1, 0), 56.66, 'snap'), at(off(rest, 1, 0), 57.3),
    at(off(rest, -3, 1), 57.4, 'snap'), at(off(rest, -3, 1), 58.0),
    // little uncertain circle 58..60.4 (old time) in cursorAt()
    at(off(rest, -3, 1), 60.4), at({ x: 432, y: 312 }, 60.95, 'snap', 0.02), at(center, 61.6, 'inOut', 0), at(center, 62.2),
    at({ x: 394, y: 306 }, 62.35, 'snap'), at({ x: 394, y: 306 }, 62.9), at({ x: 409, y: 297 }, 63.3, 'snap'), at({ x: 409, y: 297 }, 65.0),
    at(P.start, 66.2, 'inOut', 0.18), at(P.start, 66.6), at(P.programs, 67.1), at(P.programs, 67.5),
    at({ x: P.accessories.x - 30, y: P.programs.y }, 67.7), at(P.accessories, 67.95), at(P.accessories, 68.3),
    at({ x: P.notepad.x - 40, y: P.accessories.y }, 68.5), at(P.notepad, 68.85), at(P.notepad, 69.2),
    at(P.npAside, 70.0), at(P.npAside, 80.6), at(P.clock, 81.6, 'inOut', 0.12), at(P.clock, 82.3),
    at(P.dtOk, 86.2), at(P.dtOk, 86.7), at(P.npAside, 87.7), at(P.npAside, 101),
  ].map(p => ({ ...p, t: R(p.t) }));
  curPath = path([...pts, ...ai], t => (t > T.alive ? 0.6 + 1.4 * (t < R(65) ? 1 : 0.35) : 0));
  clickTimes = [16.4, 17.2, 17.35, 18.05, 18.2, 23.2, 27.4, 32.3, 32.95, 33.1, 42.3, 42.6, 43.05, 43.2, 49.6,
    50.2, 50.35, 67.9, T.dbl1, T.dbl2, T.dragA, T.startClick, T.npClick, T.clockDbl, T.clockDbl + 0.15, T.dtClose];

  const fit = { x: 400, y: 300, s: 1 };
  const C = (x, y, s) => ({ x, y, s });
  const brb = C(P.brb.x + 20, P.brb.y + 4, 2.4);
  camTrack = track([
    [0, fit], [5.6, fit], [7.6, brb, 'inOut'], [12.3, { ...brb, s: 2.6 }, 'linear'], [13.4, C(592, 170, 1.55)], [15.9, C(588, 172, 1.6), 'linear'], [16.8, fit],
    [18.5, fit], [19.3, C(P.viewerC.x, P.viewerC.y, 1.28)], [32.0, C(P.viewerC.x, P.viewerC.y + 4, 1.36), 'linear'], [32.7, fit],
    [33.3, fit], [34.0, C(P.playerC.x, P.playerC.y, 1.36)], [41.8, C(P.playerC.x, P.playerC.y, 1.44), 'linear'], [42.5, fit],
    [43.5, fit], [44.5, C(372, P.musicRow.y + 24, 2.15)], [48.8, C(374, P.musicRow.y + 26, 2.3), 'linear'], [49.9, fit],
    [55.0, fit], [57.8, C(P.bar.x, P.bar.y - 52, 2.3), 'inOut'], [62.9, C(P.bar.x, P.bar.y - 52, 2.55), 'linear'], [64.2, fit, 'out'],
    [64.9, fit], [66.0, C(P.row.x + 60, P.row.y - 10, 2.2)], [69.9, C(P.row.x + 60, P.row.y - 10, 2.45), 'linear'], [70.7, fit],
    ...[
      [45.8, fit], [51.6, C(560, 410, 1.3)], [53.2, C(430, 330, 1.12)], [56.2, C(rest.x, rest.y, 1.6)],
      [58.0, C(rest.x, rest.y, 2.7)],
      // 58..63.6 (old) follows the cursor (cameraAt)
      [63.6, C(400, 300, 2.2)], [65.2, fit], [66.6, C(170, 440, 1.7)], [68.9, C(200, 420, 1.85), 'linear'],
      [69.6, fit], [70.6, C(406, P.npText.y + 70, 2.35)], [80.0, C(406, P.npText.y + 90, 2.5), 'linear'], [81.0, fit],
      [83.0, fit], [83.45, C(P.year.x, P.year.y, 4.4), 'snap'], [85.9, C(P.year.x, P.year.y, 4.7), 'linear'], [86.9, fit],
      [87.8, fit], [89.6, C(380, P.npText.y + 120, 2.6)], [92.6, C(360, P.npText.y + 135, 3.4), 'linear'],
    ].map(([k, v, e]) => [R(k), v, e]),
  ]);
}

function cursorAt(t) {
  if (between(t, 55.6, 59.6)) {
    const k = (t - 55.6) / 4.0, a = k * Math.PI * 2 * 2.5 - Math.PI / 2;
    const r = Math.sin(k * Math.PI), b = { x: P.bar.x + 60, y: P.bar.y - 28 };
    return { x: b.x * (1 - r) + (P.bar.x + Math.cos(a) * 150) * r, y: b.y * (1 - r) + (P.bar.y - 40 + Math.sin(a) * 34) * r };
  }
  if (between(t, T.dragA, T.dragB)) {
    const d = dragAt(t);
    return { x: P.lwTitle.x + d.x, y: P.lwTitle.y + d.y };
  }
  const c0 = R(58.0), c1 = R(60.4);
  if (between(t, c0, c1)) {
    const base = curPath(c0), k = (t - c0) / (c1 - c0);
    const a = E.ease.inOut(k) * Math.PI * 2;
    return { x: base.x + Math.sin(a) * 13 + noise(t * 7, 4) * 0.7, y: base.y - (1 - Math.cos(a)) * 9 + noise(t * 7, 5) * 0.7 };
  }
  return curPath(t);
}

function cameraAt(t) {
  const f0 = R(58.0), f1 = R(63.6);
  if (between(t, f0, f1)) {
    let sx = 0, sy = 0;
    for (let i = 0; i < 12; i++) { const c = cursorAt(t - i * 0.05); sx += c.x; sy += c.y; }
    const follow = { x: sx / 12, y: sy / 12 + 8 };
    const w = E.ease.inOut(clamp((t - f0) / 0.8)) * (1 - E.ease.inOut(clamp((t - (f1 - 1)) / 1.0)));
    const base = camTrack(t);
    return { x: lerp(base.x, follow.x, w), y: lerp(base.y, follow.y, w), s: lerp(base.s, 2.7, w) };
  }
  return camTrack(t);
}

// ---------- build ----------
let trailNodes = [], commentNodes = [], taskNodes = [], post;
const TASKS = [
  ['msgr', 'tashaa_b - Instant Me...', 'doc', T.msgrOpen, T.msgrClose],
  ['pics', 'pics 2005', 'folder', T.picsOpen, T.picsClose],
  ['viewer', 'IMG_0012.JPG - Image...', 'doc', T.viewer, T.viewerClose],
  ['player', 'webcam_vid.avi - Med...', 'music', T.playerOpen, T.playerClose],
  ['music', 'My Music', 'folder', T.musicOpen, T.musicClose],
];

async function build() {
  const icons = $('#icons');
  ICONS_ON_DESK.forEach(([ic, label], i) => {
    icons.append(el('div', { class: 'icon', id: `ic${i}`, style: { left: '6px', top: `${10 + i * 70}px` } },
      el('div', { class: 'img', html: ic === 'LIME' ? limeImg(32) : icon(ic) }), el('div', {}, el('span', { class: 'lbl' }, label))));
  });
  $('#musicList').append(...MUSIC.map(([ic, n, s], i) =>
    el('div', { class: 'row', id: `mrow${i}` }, el('span', { html: icon(ic, 1) }), el('span', {}, n), el('span', { class: 'sz' }, s))));
  $('#lw').innerHTML = lwWindow();
  $('#lw [data-ico]').innerHTML = icon('exe', 1);
  $('#aviIco').innerHTML = icon('music', 3);
  $('#startico').innerHTML = icon('start', 2);
  $('#spk').innerHTML = icon('speaker', 1.4);
  $('#taskLw').innerHTML = `${limeImg(16)}LimeWire`;
  $('#taskNp').innerHTML = `${icon('notepad', 1)}Untitled - Notepad`;
  taskNodes = TASKS.map(([id, label, ic, a, b]) => {
    const n = el('button', { class: 'task', html: `${icon(ic, 1)}${label}` });
    $('#tasks').append(n);
    return [n, a, b];
  });
  const mis = document.querySelectorAll('#startmenu .mi > .i');
  ['folder', 'doc', 'computer', 'folder', 'doc', 'exe', 'computer'].forEach((ic, i) => { if (mis[i]) mis[i].innerHTML = icon(ic, 1.5); });
  document.querySelectorAll('.submenu .mi > .i').forEach(n => { n.innerHTML = icon('exe', 1); });
  $('#cArrow').innerHTML = CURSOR_ARROW;
  $('#cWait').innerHTML = CURSOR_WAIT;
  const comments = $('#comments');
  commentNodes = COMMENTS.map(([at, who, txt]) => {
    const n = el('div', { class: 'c' }, el('b', {}, who), txt);
    comments.append(n);
    return [at, n];
  });
  post = POST.make($('#postL'));
  $('#power').style.display = 'none';

  // calendar: December 2026 starts on a Tuesday
  const cal = $('#cal');
  'SMTWTFS'.split('').forEach(d => cal.append(el('b', {}, d)));
  for (let i = 0; i < 2; i++) cal.append(el('span', {}, ''));
  for (let d = 1; d <= 31; d++) cal.append(el('span', { class: d === 14 ? 'today' : '' }, String(d)));

  // wait for media so the first frames exist
  const vids = [...document.querySelectorAll('video')];
  await Promise.all(vids.map(v => (v.readyState >= 2 ? 0 : new Promise(r => v.addEventListener('loadeddata', r, { once: true })))));
  await Promise.all([...document.querySelectorAll('img')].map(i => (i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))));

  // measure click targets with all windows laid out at the identity camera
  const WINS = ['#music', '#splash', '#lw', '#np', '#dt', '#startmenu', '#subPrograms', '#subAcc', '#msgr', '#pics', '#viewer', '#player'];
  WINS.forEach(id => { $(id).style.display = 'block'; });
  P.music = measure($('#ic2 .img'));
  P.pics = measure($('#ic3 .img'));
  P.lime = measure($('#ic4 .img'));
  P.musicRow = measure($('#mrow0'), 0.3);
  P.musicClose = measure($('#musicClose'));
  P.msgrClose = measure($('#msgrClose'));
  P.brb = measure($('#brb'), 0.4);
  P.thumb0 = measure($('#th0 .im'));
  P.thumb3 = measure($('#th3 .im'));
  P.picsClose = measure($('#picsClose'));
  P.next = measure($('#viewerNext'));
  P.viewerClose = measure($('#viewerClose'));
  P.viewerC = measure($('#viewer'));
  P.playerC = measure($('#player'));
  P.playerClose = measure($('#playerClose'));
  P.playerAside = measure($('#player .seek'), 0.82, 2.4);
  P.bar = measure($('#splash .track'));
  P.lwTitle = measure($('#lw .title-bar'), 0.42);
  P.row = measure($('#lw [data-row] td'), 0.4);
  P.npText = measure($('#nptext'), 0.02, 0.04);
  P.npAside = measure($('#nptext'), 0.86, 0.9);
  P.year = measure($('#year'));
  P.dtOk = measure($('#dtok'));
  P.start = measure($('#startbtn'));
  P.programs = measure($('#miPrograms'), 0.55);
  P.accessories = measure($('#miAccessories'), 0.45);
  P.notepad = measure($('#miNotepad'), 0.4);
  P.clock = measure($('#clock'));
  WINS.forEach(id => { $(id).style.display = 'none'; });
  for (const id of ['#subPrograms', '#subAcc']) $(id).style.display = '';

  // window trails: a snapshot of the frozen window stamped every 1/25 s while dragged
  const n = Math.ceil((T.dragB - T.dragA) * 25) + 1;
  for (let i = 0; i < n; i++) {
    const c = $('#lw').cloneNode(true);
    c.removeAttribute('id');
    c.classList.add('frozen');
    c.querySelector('[data-t]').textContent = 'LimeWire (Not Responding)';
    c.querySelector('[data-row]').classList.add('hl');
    $('#trails').append(c);
    trailNodes.push(c);
  }
  buildPaths();
  drawTitle();
}

function drawTitle() {
  const cv = $('#titlecv'), g = cv.getContext('2d');
  const word = 'SIMPOSTER.EXE', px = 16, gap = 1;
  const w = word.length * (5 + gap) * px - gap * px, x0 = (1920 - w) / 2, y0 = (1080 - 7 * px) / 2;
  g.fillStyle = '#000'; g.fillRect(0, 0, 1920, 1080);
  [...word].forEach((ch, i) => FONT[ch].forEach((row, y) => [...row].forEach((b, x) => {
    if (b !== '#') return;
    g.fillStyle = '#7ed321';
    g.fillRect(x0 + (i * (5 + gap) + x) * px, y0 + y * px, px - 2, px - 2);
  })));
}

// ---------- render ----------
async function render(t) {
  // camera: focal point (desktop px) and zoom; desktop px -> stage = 240 + 1.8x
  const cam = cameraAt(t);
  const fx = 240 + 1.8 * cam.x, fy = 1.8 * cam.y;
  const shake = t > T.title ? 0 : noise(t * 0.7, 9) * 1.2;
  $('#world').style.transform = `translate(${960 + shake}px, ${540}px) scale(${cam.s}) translate(${-fx}px, ${-fy}px)`;

  // the BIOS from the prologue finishes, then Windows comes up
  const booting = t < T.desk;
  $('#postL').style.display = booting ? '' : 'none';
  if (booting) POST.draw(post, 10.4 + t);
  $('#bezel').style.opacity = prog(t, 0.2, 1.4);
  $('#desk').style.filter = `brightness(${1 + noise(t * 3, 3) * 0.03 + (t < T.desk + 0.8 ? (1 - prog(t, T.desk, T.desk + 0.8)) * 0.5 : 0)}) contrast(1.05) saturate(1.1)`;

  // desktop icon selection
  const sel = between(t, 17.0, T.picsOpen) ? 3 : between(t, 42.95, T.musicOpen) ? 2 : between(t, 50.1, T.lwOpen) ? 4 : -1;
  document.querySelectorAll('.icon').forEach((n, i) => n.classList.toggle('sel', i === sel));

  // messenger, photos, webcam clip, My Music
  E.show($('#msgr'), between(t, T.msgrOpen, T.msgrClose));
  E.show($('#pics'), between(t, T.picsOpen, T.picsClose));
  $('#th0').classList.toggle('sel', between(t, 18.05, 32.95));
  $('#th3').classList.toggle('sel', t >= 32.95);
  E.show($('#viewer'), between(t, T.viewer, T.viewerClose));
  const ph = t < T.photo2 ? 0 : t < T.photo3 ? 1 : 2;
  const src = `../../gen/act1/${PHOTOS[ph][0]}.png`;
  if (!$('#viewerImg').src.endsWith(src.slice(5))) $('#viewerImg').src = src;
  $('#viewerT').textContent = `${PHOTOS[ph][1]} - Image Preview`;
  const playerOn = between(t, T.playerOpen, T.playerClose);
  E.show($('#player'), playerOn);
  if (playerOn) {
    const v = $('#web1'), vt = clamp(t - W, 0, 5.95);
    await E.seekVideo(v, vt);
    $('#knob').style.left = `${(vt / 6) * 100}%`;
    $('#ptime').textContent = `00:0${Math.floor(vt)}`;
  }
  E.show($('#music'), between(t, T.musicOpen, T.musicClose));

  // splash: crawls to 67% and sits there
  E.show($('#splash'), between(t, T.splash, T.lwOpen));
  let pct = Math.round(67 * E.ease.out(prog(t, T.splash + 0.2, T.stuck)));
  if (t > T.jump) pct = 67 + Math.round(33 * prog(t, T.jump, T.jump + 0.3));
  $('#splashFill').style.width = `${pct}%`;
  $('#splashMsg').textContent = pct >= 100 ? 'Starting Connections...' :
    `${pct < 20 ? 'Loading Messages...' : pct < 40 ? 'Loading Core Components...' : pct < 60 ? 'Loading Downloads...' : 'Loading User Interface...'} ${pct}%`;

  // LimeWire window + freeze + drag
  const lwOn = t >= T.lwOpen;
  E.show($('#lw'), lwOn);
  $('#lw [data-row]').classList.toggle('hl', t >= T.rowClick);
  const frozen = between(t, T.freeze, T.unfreeze);
  $('#lw').classList.toggle('frozen', frozen);
  $('#lw [data-t]').textContent = frozen ? 'LimeWire (Not Responding)' : 'LimeWire: Enabling Open Information Sharing';
  const d = dragAt(Math.min(t, T.dragB));
  $('#lw').style.transform = `translate(${d.x}px, ${d.y}px)`;
  trailNodes.forEach((n, i) => {
    const ts = T.dragA + i / 25;
    const on = t >= ts && t < T.wipeB;
    n.style.display = on ? 'block' : 'none';
    if (on) { const p = dragAt(ts); n.style.transform = `translate(${p.x}px, ${p.y}px)`; }
  });
  const wipe = prog(t, T.wipeA, T.wipeB, 'inOut');
  $('#trails').style.clipPath = `inset(0 0 ${wipe * 100}% 0)`;

  // taskbar
  const open = taskNodes.filter(([, a, b]) => between(t, a, b));
  taskNodes.forEach(([n, a, b]) => { n.style.display = between(t, a, b) ? '' : 'none'; n.classList.remove('on'); });
  if (open.length) open.sort((x, y) => y[1] - x[1])[0][0].classList.add('on');
  $('#taskLw').style.display = lwOn ? '' : 'none';
  $('#taskLw').classList.toggle('on', lwOn && t < T.npOpen);

  // start menu
  const menuOn = between(t, T.startClick, T.npClick);
  $('#startmenu').style.display = menuOn ? 'block' : 'none';
  $('#startbtn').style.boxShadow = menuOn ? 'inset -1px -1px #fff, inset 1px 1px #0a0a0a, inset -2px -2px #dfdfdf, inset 2px 2px grey' : '';
  $('#subPrograms').style.display = t >= T.programs ? 'block' : 'none';
  $('#subAcc').style.display = t >= T.acc ? 'block' : 'none';
  $('#miPrograms').classList.toggle('hot', t >= R(66.9));
  $('#miAccessories').classList.toggle('hot', t >= R(67.8));
  $('#miNotepad').classList.toggle('hot', t >= R(68.7));

  // notepad
  E.show($('#np'), t >= T.npOpen);
  $('#taskNp').style.display = t >= T.npOpen ? '' : 'none';
  $('#taskNp').classList.toggle('on', t >= T.npOpen && !between(t, T.dtOpen, T.dtClose));
  $('#typed').textContent = typed(t);
  const lastKey = TYPE_OPS.some(op => t >= op.at && t < op.at + op.type.length / op.cps * 1.3);
  $('#caret').style.opacity = lastKey || Math.floor(t * 1.9) % 2 === 0 ? 1 : 0;

  // date/time
  E.show($('#dt'), between(t, T.dtOpen, T.dtClose));
  const secs = 12 + Math.floor(t - T.dtOpen);
  $('#dttime').value = `4:47:${String(clamp(secs, 0, 59)).padStart(2, '0')} PM`;
  const sa = (secs / 60) * 360, ma = (47 / 60) * 360, ha = ((4 + 47 / 60) / 12) * 360;
  const hand = (a, l, w, c) => `<line x1="0" y1="0" x2="${Math.sin(a * Math.PI / 180) * l}" y2="${-Math.cos(a * Math.PI / 180) * l}" stroke="${c}" stroke-width="${w}"/>`;
  $('#clockface').innerHTML = `<circle r="46" fill="#fff" stroke="#808080" stroke-width="2"/>${hand(ha, 24, 5, '#000')}${hand(ma, 36, 3, '#000')}${hand(sa, 40, 1.5, '#c00')}`;

  // clock + cursor
  $('#clock').textContent = clockText(t);
  const c = cursorAt(t);
  const waiting = between(t, T.desk, 4.5) || between(t, 50.45, T.splash + 0.3) || between(t, T.dbl2 + 0.2, T.wipeB);
  $('#cursor').style.transform = `translate(${c.x}px, ${c.y}px)`;
  $('#cursor').style.display = t >= T.desk && t < T.flicker + 0.3 ? '' : 'none';
  E.show($('#cArrow'), !waiting);
  E.show($('#cWait'), waiting);
  $('#cWait').style.transform = waiting ? 'translate(-8px,-10px)' : '';

  // live stream PIP: the active clip; p2 ping-pongs its silent tail while the webcam clip plays
  const pipOn = t >= T.desk && t < T.liveEnd + 2;
  $('#pip').style.opacity = pipOn ? 1 - prog(t, T.liveEnd + 0.8, T.liveEnd + 1.8) : 0;
  $('#pip').style.transform = `translateY(${(1 - E.ease.out(prog(t, T.desk + 0.4, T.desk + 1.2))) * 30}px)`;
  let k = 0;
  PIP.forEach((s, i) => { if (t >= s) k = i; });
  PIP.forEach((s, i) => { $(`#p${i + 1}`).style.display = i === k ? 'block' : 'none'; });
  if (pipOn) {
    let lt = Math.max(0, t - PIP[k]);
    const len = PIP_LEN[k] - 0.05;
    if (lt > len) { const span = 2.2, ph2 = (lt - len) % (2 * span); lt = len - (ph2 < span ? ph2 : 2 * span - ph2); }
    await E.seekVideo($(`#p${k + 1}`), lt);
  }
  $('#viewers').textContent = t < 10 ? '7' : t < 25 ? '9' : t < 45 ? '12' : t < 60 ? '14' : '11';
  const shown = commentNodes.filter(([at]) => t >= at);
  commentNodes.forEach(([at, n]) => {
    const idx = shown.findIndex(s => s[1] === n);
    const visible = idx >= 0 && idx >= shown.length - 5;
    n.style.display = visible ? '' : 'none';
    n.style.opacity = visible ? Math.min(1, prog(t, at, at + 0.25) * (idx === shown.length - 5 && shown.length > 5 ? 0.5 : 1)) : 0;
  });
  E.show($('#ended'), t >= T.liveEnd);

  // resolution-change flicker and title
  const fl = between(t, T.flicker, T.title);
  $('#crt').style.transform = `scale(1.8) ${fl ? `scaleY(${1 - prog(t, T.flicker, T.flicker + 0.35, 'in')})` : ''}`;
  $('#crt').style.transformOrigin = fl ? '50% 50%' : '0 0';
  $('#title').style.display = t >= T.flicker + 0.4 ? 'flex' : 'none';
  const glitch = between(t, T.title, T.title + 0.5) || between(t, R(97.2), R(97.35));
  $('#titlecv').style.opacity = t < T.title ? 0 : (glitch ? (Math.floor(t * 30) % 2 ? 1 : 0.15) : 1) * (1 - prog(t, DUR - 1.2, DUR));
  $('#titlecv').style.transform = glitch ? `translateX(${noise(t * 40, 2) * 14}px)` : '';
}

// ---------- audio ----------
// sound effects sit well under the voices: the stream mic is the loudest thing in the room
const mic = 'aecho=0.8:0.5:19:0.08';
const cues = [
  { at: 0, src: 'audio/sfx/room.wav', gain: -35, loop: true, dur: DUR, fade: 2 },
  { at: 0, src: 'audio/sfx/fan.wav', gain: -35, loop: true, dur: DUR, fade: 2 },
  ...PIP.map((at, i) => ({ at, src: `audio/act1/p${i + 1}_danny.mp3`, gain: 0, vo: true, filter: mic })),
  // the 2005 clip plays through the monitor's little speaker
  { at: W, src: 'gen/act1/web1.mp4', gain: -5, dur: 6, fade: 0.3, vo: true, filter: 'highpass=f=320,lowpass=f=3600,aecho=0.8:0.4:11:0.18' },
  { at: T.desk, src: 'audio/sfx/hdd_soft.wav', gain: -24 },
  { at: T.msgrOpen, src: 'audio/sfx/ding.wav', gain: -22 },
  { at: T.picsOpen - 0.1, src: 'audio/sfx/hdd_soft.wav', gain: -24 },
  { at: T.playerOpen - 0.1, src: 'audio/sfx/hdd.wav', gain: -24 },
  { at: T.musicOpen - 0.1, src: 'audio/sfx/hdd_soft.wav', gain: -24 },
  { at: T.limeOpen + 0.05, src: 'audio/sfx/hdd.wav', gain: -21 },
  { at: T.splash + 0.4, src: 'audio/sfx/hdd_soft.wav', gain: -23 },
  { at: 57.2, src: 'audio/sfx/hdd_soft.wav', gain: -25 },
  { at: T.dbl2 + 0.1, src: 'audio/sfx/hdd_long.wav', gain: -20 },
  { at: T.liveEnd, src: 'audio/sfx/blip_end.wav', gain: -18 },
  { at: R(47.0), src: 'audio/sfx/drone.wav', gain: -18 },
  { at: T.unfreeze - 0.3, src: 'audio/sfx/hdd_soft.wav', gain: -16 },
  { at: R(56.36), src: 'audio/sfx/tick.wav', gain: -18 }, { at: R(56.66), src: 'audio/sfx/tick.wav', gain: -18 },
  { at: R(57.4), src: 'audio/sfx/tick.wav', gain: -16 }, { at: R(60.95), src: 'audio/sfx/tick.wav', gain: -15 },
  { at: T.npClick + 0.15, src: 'audio/sfx/hdd_soft.wav', gain: -16 },
  { at: R(80.0), src: 'audio/sfx/drone.wav', gain: -15, dur: 12.6, fade: 1 },
  { at: R(83.4), src: 'audio/sfx/glitch.wav', gain: -14 },
  { at: R(90.9), src: 'audio/vo/a1_ohno.wav', gain: -4 },
  { at: T.flicker, src: 'audio/sfx/degauss.wav', gain: -9 },
  { at: T.title, src: 'audio/sfx/glitch.wav', gain: -10 },
  { at: T.title, src: 'audio/sfx/drone.wav', gain: -12, dur: DUR - T.title, fade: 1.5 },
];
// buildPaths() fills clickTimes; the same list is mirrored here for the audio, which is read before build
for (const at of [16.4, 17.2, 17.35, 18.05, 18.2, 23.2, 27.4, 32.3, 32.95, 33.1, 42.3, 42.6, 43.05, 43.2, 49.6,
  50.2, 50.35, 67.9, T.dbl1, T.dbl2, T.dragA, T.startClick, T.npClick, T.clockDbl, T.clockDbl + 0.15, T.dtClose])
  cues.push({ at, src: 'audio/sfx/click.wav', gain: at > T.alive ? -16 : -19 });
for (const at of typerKeyTimes(TYPE_OPS)) cues.push({ at, src: 'audio/sfx/tick.wav', gain: -26, rate: 0.7 });

Scene.define({ duration: DUR, build, render, cues });
