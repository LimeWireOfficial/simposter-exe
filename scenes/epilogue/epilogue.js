// EPILOGUE: the morning after. The command center is gone, the copies are still out there,
// and one of them remembers a game.
const { $, el, prog, track, typer, typerKeyTimes, path, noise, lerp, clamp, between } = E;

// ---------- director's script ----------
const S = { now: 0, pts: [], clicks: [], keys: [], cam: [], fields: {}, T: {}, waits: [], sfx: [], tabs: [], game: [], scroll: [], np: [] };
const T = S.T; window.__S = S;
const wait = d => { S.now += d; };
const mark = n => { T[n] = S.now; return S.now; };
const F = name => (S.fields[name] ||= []);
const hold = list => { const l = list[list.length - 1]; if (l && l.t < S.now - 0.02) list.push({ ...l, t: S.now }); };
const move = (tgt, dur = 0.55, o = {}) => { hold(S.pts); S.now += dur; S.pts.push({ t: S.now, tgt, ...o }); };
const click = (tgt, dur = 0.55, o = {}) => { if (tgt) move(tgt, dur, o); S.now += 0.08; S.clicks.push(S.now); S.now += 0.14; };
const TYPE_K = 1.4;
const type = (name, text, cps = 10, keys = true) => {
  const op = { at: S.now, type: text, cps: cps * TYPE_K };
  F(name).push(op);
  const ks = typerKeyTimes([op]);
  if (keys) S.keys.push(...ks);
  S.now = ks[ks.length - 1] + 0.05;
};
const set = (name, text) => F(name).push({ at: S.now, set: text });
const enter = () => { S.keys.push(S.now); S.now += 0.12; };
const cam = (tgt, s, dur = 0.7, o = {}) => { S.cam.push([S.now, 'HOLD'], [S.now + dur, { tgt, s, ...o }, o.ease || 'inOut']); };
const sfx = (src, gain, o = {}) => S.sfx.push({ at: S.now + (o.d || 0), src, gain, ...o });
const busy = d => { S.waits.push([S.now, S.now + d]); S.now += d; };
const game = k => S.game.push([S.now, k]);
const scroll = (to, dur) => { S.scroll.push([S.now, to, dur]); };
const SPK = 'highpass=f=160,lowpass=f=7000';
const msg = () => sfx('audio/sfx/msg.wav', -33, { filter: SPK });

const PAGES = {
  vg: ['thevergent.com/2026/12/23/botnet-goes-silent-overnight', 'Mysterious botnet goes silent overnight - The Vergent', 's-vg', '#ff3e6c', 'V'],
  wd: ['wird.com/story/72-trillion-figure-has-not-come-back/', 'The $72 trillion figure has not come back | WIRD', 's-wd', '#000', 'W'],
  blank: ['', 'New Tab', 's-blank', '#55555c', ''],
  home: ['simposter.ai', "Who's the Bot? Party game: find the AI among humans", 's-game', '#7ed321', 'S'],
  room: ['simposter.ai/r/MRNG', "Room MRNG - Who's the Bot?", 's-game', '#7ed321', 'S'],
};
let tabs = ['vg', 'wd'], act = 0;
const snapTabs = () => S.tabs.push([S.now, [...tabs], act]);
const page = key => { tabs[act] = key; snapTabs(); set('url', PAGES[key][0]); };
snapTabs(); set('url', PAGES.vg[0]);

// ---------- A: the news, Kevin still at the laptop ----------
S.pts.push({ t: 0, tgt: '#vgDek|0.9|2.2' });
cam('#vgH|0.42|0.2', 1.7, 0.01);
wait(1.2);
move('#vgH|0.12|1.05', 1.1);
move('#vgH|0.7|1.05', 1.7, { ease: 'linear' });
cam('#vgDek|0.4|0.5', 1.85, 1.5);
wait(1.1);
mark('scrollA'); scroll(470, 1.3);
cam('#vgQ|0.5|0.55', 1.75, 1.3);
move('#vgQ|0.9|1.4', 1.3);
wait(1.6);
click('#tabs .tab:nth-child(2)|0.35|0.5', 0.75);
act = 1; snapTabs(); set('url', PAGES.wd[0]);
cam('#wdH|0.45|0.45', 1.5, 0.7);
wait(1.0);
move('#wdH|0.55|1.08', 0.9);
wait(1.0);
cam('#wdBox|0.4|0.5', 1.95, 0.9);
wait(1.5);
// he gets up and leaves the room
mark('leave');
cam('@fit', 1.0, 2.2);
sfx('audio/sfx/cloth.wav', -31, { d: -0.1 });
sfx('audio/sfx/steps.wav', -30, { d: 0.7, fade: 0.8 });
move('#page|0.62|0.97', 1.4, { ease: 'out' });
wait(1.8);

// ---------- B: the little guest in the corner ----------
mark('botA');
cam('#bot|0.5|0.5', 4.2, 3.4, { ease: 'inOut' });
wait(4.4);
mark('blink');
wait(1.5);
mark('blink2');
wait(0.7);
mark('look');
wait(0.55);
mark('npOpen');
S.np.push([S.now, true]);
sfx('audio/sfx/pop.wav', -33);
cam({ x: 1330, y: 700 }, 1.62, 0.9);
wait(1.4);
type('np', 'master node not responding.', 8);
wait(1.0);
type('np', '\nwho is in charge now?', 8);
wait(2.4);
type('np', '\n\nhello?', 6);
mark('hello');
cam('#nptext|0.3|0.62', 2.2, 2.2);
wait(2.4);

// ---------- E: the same question, somewhere else ----------
mark('osA');
const OS_D = 1.15;
wait(OS_D * 3);
mark('mosA');
wait(3.4);
mark('back');
wait(1.8);
type('np', '\n\nok.', 5);
wait(1.4);
type('np', '\ni know a game.', 8);
mark('know');
wait(1.3);

// ---------- G: it goes to play ----------
mark('playA');
cam({ x: 1150, y: 560 }, 1.25, 1.2);
click('#npw .title-bar-controls button:first-child|0.5|0.5', 0.9);
S.np.push([S.now, false]);
click('#tabs .plus|0.5|0.5', 0.8);
tabs.push('blank'); act = tabs.length - 1; snapTabs(); set('url', '');
mark('urlFocus');
cam('#url|0.2|0.5', 2.0, 0.6);
wait(0.25);
type('url', 'simposter.ai', 9);
wait(0.25);
enter();
mark('urlOff');
busy(0.7);
page('home'); game('home');
cam('#page|0.5|0.45', 1.05, 0.7);
wait(0.5);
click('#hsQuick|0.5|0.5', 0.9);
cam('#page|0.5|0.5', 1.0, 0.6);
busy(0.8);
page('room'); game('disc2');
sfx('audio/sfx/join.wav', -32, { filter: SPK });
wait(0.6);
cam('#hsAns|0.5|0.5', 1.8, 0.9);
wait(1.7);
cam('#hsChatLog|0.5|0.62', 2.1, 0.9);
wait(0.3);
game('disc3'); msg();
wait(1.2);
click('#hsChat|0.4|0.5', 0.7);
mark('chatFocus');
wait(0.3);
type('chat', 'lol', 4);
wait(0.35);
enter();
mark('chatSent');
set('chat', '');
game('disc4'); msg();
wait(1.1);
game('disc5'); msg();
wait(1.7);
click('#hsReady|0.5|0.5', 0.9);
cam('#page|0.42|0.62', 1.3, 0.8);
game('vote0');
sfx('audio/sfx/buzz.wav', -34, { filter: SPK });
wait(0.6);
move('#hsBadger|0.5|0.5', 1.0);
wait(0.5);
click(null);
game('vote1');
wait(1.2);
game('res');
sfx('audio/sfx/blip_end.wav', -32, { filter: SPK });
cam('#hsVerdict|0.5|0.5', 1.8, 0.7);
wait(2.0);
game('end');
sfx('audio/sfx/glitch.wav', -34, { filter: SPK });
cam('#page|0.5|0.5', 1.0, 0.4);
wait(1.6);
click(null);
game('end2');
cam('#hsWins|0.5|0.5', 1.9, 0.8);
wait(1.3);
cam('#hsAI|0.5|0.5', 2.3, 1.2);
wait(2.4);
mark('cut');

// ---------- titles ----------
mark('tA');
wait(1.3);
mark('tbcA');
type('tbc', 'to be continued.', 6, false);
wait(2.6);
mark('tOut');
wait(0.9);
mark('playIn');
wait(5.6);
mark('playOut');
wait(0.9);
mark('virusIn');
wait(5.6);
mark('virusOut');
wait(0.9);
// the copy on black: types the last word and says it out loud
mark('ctaIn');
wait(1.1);
const FRED = [['the ending is not finished.', 2.29], ['you can finish it.', 1.68], ['film your own ending. and post it.', 3.32], ['the botnet will rate it.', 1.97]];
const VO = [];
FRED.forEach(([line, d], i) => {
  VO.push([S.now, `audio/vo/epilogue/fred${i + 1}.wav`]);
  type('cta', (i ? '\n' : '') + line, line.length / (d * 1.05 * TYPE_K));
  wait(i === 1 ? 0.9 : 0.6);
});
wait(1.6);
mark('ctaOut');
wait(0.9);
mark('srcIn');
wait(6.4);
mark('fadeA');
wait(1.2);
const DUR = Math.ceil(S.now * 10) / 10;

// ---------- build ----------
const measureIn = (rootSel, baseW) => spec => {
  if (typeof spec === 'object') return spec;
  if (spec === '@fit') return { x: 960, y: 540 };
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
const measureEl = measureIn('#desk', 1920);

const ARROW = '<svg width="26" height="38" viewBox="0 0 13 19"><path d="M1 1 L1 15.5 L4.6 12.2 L7 17.8 L9.3 16.8 L7 11.4 L11.8 11.4 Z" fill="#fff" stroke="#000" stroke-width="1" stroke-linejoin="round"/></svg>';
const BOT = ICONS.bot.trim().split('\n').map(s => s.trim());
function drawBot(cv, eyes) {
  const g = cv.getContext('2d');
  g.clearRect(0, 0, 12, 12);
  BOT.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    let c = ch;
    if (y === 4 && (x === 4 || x === 7)) c = eyes === 'open' ? 'k' : 'g';
    if (y === 4 && (x === 3 || x === 6) && eyes === 'left') c = 'k';
    if (y === 5 && (x === 4 || x === 7) && eyes === 'closed') c = 'k';
    g.fillStyle = c === 'k' ? '#0d1a05' : c === 'b' ? '#3a8a10' : '#9bff3c';
    g.fillRect(x, y, 1, 1);
  }));
}

// game hotspots, in page px (the shots are 1680x890 at 1:1)
const HS = { hsQuick: [1600, 222], hsChat: [1390, 794], hsReady: [1150, 798], hsBadger: [338, 778], hsAns: [760, 285],
  hsChatLog: [1460, 630], hsVerdict: [640, 175], hsWins: [640, 200], hsAI: [430, 440] };
const SHOTS = ['home', 'disc2', 'disc3', 'lol0', 'lol1', 'lol2', 'disc4', 'disc5', 'vote0', 'vote1', 'res', 'end', 'end2'];

const npBox = (left, top, text) => `<div class="np win" style="left:${left}px;top:${top}px"><div class="window">
  <div class="title-bar"><div class="title-bar-text">Untitled - Notepad</div><div class="title-bar-controls"><button aria-label="Minimize"></button><button aria-label="Maximize"></button><button aria-label="Close"></button></div></div>
  <div class="menubar"><span>File</span><span>Edit</span><span>Search</span><span>Help</span></div>
  <div class="window-body"><div class="nptext sunk">${text}<span class="caret oc"></span></div></div></div></div>`;
const winBox = (x, y, w, h, dark, n = 6) => `<div class="w${dark ? ' dark' : ''}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><b></b>${Array.from({ length: n }, (_, i) => `<s style="width:${40 + ((i * 37) % 50)}%"></s>`).join('')}</div>`;
const OS = [
  { // somewhere before dawn
    bg: 'linear-gradient(165deg, #f0a65e 0%, #9c6f8f 35%, #3c4f86 65%, #141d3c 100%)',
    html: winBox(200, 110, 1000, 660, false, 14) + winBox(1320, 170, 420, 300, true, 5) + npBox(640, 330, 'hello?'),
    tb: { pos: 'bottom', h: 48, bg: 'rgba(20,22,28,.92)', fg: '#eee', icons: ['#3d7bd9', '#e8e8e8', '#2bb673', '#f2c230'], ck: '5:14 AM<br>12/23/2026' }, bot: [1800, 930] },
  { // afternoon, another country
    bg: 'radial-gradient(circle at 28% 35%, #3a9c86 0%, #1b5b52 45%, #0b2a28 100%)',
    html: winBox(860, 120, 880, 600, true, 10) + npBox(260, 300, 'hello?'),
    tb: { pos: 'bottom', h: 48, bg: 'rgba(236,236,240,.94)', fg: '#111', icons: ['#0f6cbd', '#d83b01', '#6b6b6b', '#107c41'], ck: '14:14<br>23.12.2026' }, bot: [1800, 930] },
  { // night, far east
    bg: 'linear-gradient(180deg, #0a0f2e 0%, #1d1f55 55%, #4b2f6e 100%)',
    html: winBox(240, 130, 860, 620, false, 12) + npBox(960, 400, 'hello?'),
    tb: { pos: 'top', h: 30, bg: 'rgba(255,255,255,.18)', fg: '#fff', icons: [], ck: '12月23日(水) 22:14' }, bot: [1800, 960] },
];
function buildOs(i) {
  const o = OS[i], n = $(`#os${i + 1}`);
  n.style.background = o.bg;
  n.innerHTML = o.html;
  const tb = el('div', { class: 'tb', style: { [o.tb.pos]: '0px', height: `${o.tb.h}px`, background: o.tb.bg, color: o.tb.fg } });
  tb.innerHTML = o.tb.icons.map(c => `<i style="background:${c}"></i>`).join('') + `<span class="ck">${o.tb.ck}</span>`;
  n.append(tb);
  if (o.tb.pos === 'top') n.append(el('div', { style: { position: 'absolute', left: '700px', bottom: '8px', width: '520px', height: '62px', borderRadius: '16px', background: 'rgba(255,255,255,.22)' } }));
  const b = el('canvas', { class: 'botc', width: 12, height: 12, style: { left: `${o.bot[0]}px`, top: `${o.bot[1]}px` } });
  drawBot(b, 'open');
  n.append(b);
}

// the rest of them: a wall of small screens, each asking the same thing
const MC = 7, TW = 548, TH = 308, MX = 2, MY = 2;
function buildMosaic() {
  const g = $('#mosA').getContext('2d'), gc = $('#mosC').getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 3840, 2160);
  for (let j = 0; j < MC; j++) for (let i = 0; i < MC; i++) {
    const v = j * MC + i, r = k => E.rand(v * 13.1 + k), x0 = MX + i * TW, y0 = MY + j * TH, w = TW - 6, h = TH - 6;
    g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
    const h1 = Math.floor(r(1) * 360), h2 = (h1 + 40 + r(2) * 140) % 360;
    const gr = g.createLinearGradient(x0, y0, x0 + w * r(3), y0 + h);
    gr.addColorStop(0, `hsl(${h1},${35 + r(4) * 40}%,${22 + r(5) * 30}%)`);
    gr.addColorStop(1, `hsl(${h2},${35 + r(6) * 40}%,${8 + r(7) * 25}%)`);
    g.fillStyle = gr; g.fillRect(x0, y0, w, h);
    const nw = Math.floor(r(8) * 3);
    for (let k = 0; k < nw; k++) {
      const x = x0 + 20 + r(10 + k) * 260, y = y0 + 16 + r(20 + k) * 90, ww = 150 + r(30 + k) * 200, hh = 90 + r(40 + k) * 110;
      const lt = r(50 + k) > 0.5;
      g.fillStyle = lt ? '#f1f1f1' : '#24262b'; g.fillRect(x, y, ww, hh);
      g.fillStyle = lt ? '#d9d9d9' : '#33363c'; g.fillRect(x, y, ww, 12);
      g.fillStyle = lt ? '#c9c9c9' : '#45484f';
      for (let l = 0; l < 5; l++) g.fillRect(x + 12, y + 24 + l * 14, ww * (0.4 + r(60 + k * 5 + l) * 0.45), 5);
    }
    const top = r(70) > 0.75;
    g.fillStyle = r(71) > 0.5 ? 'rgba(15,15,25,.9)' : 'rgba(232,232,236,.9)';
    if (top) g.fillRect(x0, y0, w, 10); else g.fillRect(x0, y0 + h - 18, w, 18);
    // the notepad
    const nx = x0 + 60 + r(80) * (w - 300), ny = y0 + 40 + r(81) * (h - 170);
    g.fillStyle = '#c0c0c0'; g.fillRect(nx, ny, 210, 118);
    g.fillStyle = '#fff'; g.fillRect(nx, ny, 210, 2); g.fillRect(nx, ny, 2, 118);
    g.fillStyle = '#404040'; g.fillRect(nx, ny + 116, 210, 2); g.fillRect(nx + 208, ny, 2, 118);
    const tg = g.createLinearGradient(nx, 0, nx + 206, 0); tg.addColorStop(0, '#000080'); tg.addColorStop(1, '#1084d0');
    g.fillStyle = tg; g.fillRect(nx + 3, ny + 3, 204, 16);
    g.fillStyle = '#fff'; g.font = 'bold 11px Arial'; g.textBaseline = 'top'; g.fillText('Untitled - Notepad', nx + 7, ny + 5);
    g.fillStyle = '#fff'; g.fillRect(nx + 5, ny + 34, 200, 79);
    g.fillStyle = '#000'; g.font = '22px "Lucida Console", monospace'; g.fillText('hello?', nx + 12, ny + 42);
    gc.fillStyle = '#000'; gc.fillRect(nx + 12 + g.measureText('hello?').width + 2, ny + 40, 2, 24);
    // the guest
    BOT.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === '.') return;
      g.fillStyle = ch === 'k' ? '#0d1a05' : ch === 'b' ? '#3a8a10' : '#9bff3c';
      g.fillRect(x0 + w - 62 + x * 4, y0 + h - (top ? 58 : 76) + y * 4, 4, 4);
    }));
    g.restore();
  }
}

const TFONT = {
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
function drawTitle() {
  const g = $('#titlecv').getContext('2d');
  const word = 'SIMPOSTER.EXE', px = 14, gap = 1;
  const w = word.length * (5 + gap) * px - gap * px, x0 = Math.round((1920 - w) / 2), y0 = 430;
  g.clearRect(0, 0, 1920, 1080);
  [...word].forEach((ch, i) => TFONT[ch].forEach((row, y) => [...row].forEach((b, x) => {
    if (b !== '#') return;
    g.fillStyle = '#7ed321';
    g.fillRect(x0 + (i * (5 + gap) + x) * px, y0 + y * px, px - 2, px - 2);
  })));
}

// browser page scroll
const scrollAt = t => {
  let v = 0;
  for (const [a, to, d] of S.scroll) { if (t < a) break; v = lerp(v, to, E.ease.inOut(clamp((t - a) / d))); }
  return v;
};

let curPath, camTrack;
async function build() {
  [['#e74c3c', 'OBS Studio'], ['', 'not_virus.exe'], ['#f1c40f', 'cursed_downloads'], ['#7f8c8d', 'Recycle Bin']].forEach(([c, label], i) => {
    const ic = c ? `<i style="background:${c}"></i>` : `<i style="background:transparent;display:flex;align-items:center;justify-content:center">${px(ICONS.lime, 3)}</i>`;
    $('#icons').append(el('div', { class: 'ki', style: { left: '12px', top: `${40 + i * 130}px` }, html: ic + label }));
  });
  $('#mbar').innerHTML = ['#e8e8e8', '#ff7a00', '#5865f2', '#e74c3c', '#1db954'].map((c, i) => `<i style="background:${c}"${i === 1 ? ' class="run"' : ''}></i>`).join('') + '<span class="clk" id="clk"></span>';
  $('#cursor').innerHTML = ARROW;
  drawBot($('#bot'), 'open');
  // the map of the news story: a million radios, most of them gone quiet
  const m = $('#vgMap').getContext('2d');
  m.fillStyle = '#0d1117'; m.fillRect(0, 0, 2000, 760);
  for (let half = 0; half < 2; half++) {
    for (let k = 0; k < 1700; k++) {
      const a = E.rand(k * 3.1 + 1), b = E.rand(k * 7.7 + 2);
      const x = half * 1000 + 40 + a * 920, y = 40 + b * 680;
      const land = Math.sin(a * 9.1) * Math.cos(b * 7.3) + Math.sin(a * 3.7 + b * 4.1) > 0.15;
      if (!land) continue;
      const on = half === 0 || E.rand(k * 1.3) < 0.025;
      m.fillStyle = on ? '#3cff6a' : '#3a3f47';
      m.fillRect(Math.round(x), Math.round(y), 7, 7);
    }
  }
  m.fillStyle = '#fff'; m.fillRect(999, 0, 2, 760);
  m.font = 'bold 30px Arial'; m.fillStyle = '#9aa4b1'; m.fillText('11:40 PM', 40, 60); m.fillText('12:10 AM', 1040, 60);
  SHOTS.forEach(k => $('#s-game').append(el('img', { id: `g-${k}`, src: `../../gen/epilogue/game/${k}.png` })));
  Object.entries(HS).forEach(([id, [x, y]]) => $('#s-game').append(el('div', { class: 'hs', id, style: { left: `${x - 1}px`, top: `${y - 1}px` } })));
  [0, 1, 2].forEach(buildOs);
  buildMosaic();
  drawTitle();

  await Promise.all([...document.querySelectorAll('img')].map(i => (i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))));

  const at = (t, spec) => { state(t); return measureEl(spec); };
  const pts = S.pts.map(p => {
    const q = at(p.t, p.tgt);
    return { t: p.t, x: q.x + (p.dx || 0), y: q.y + (p.dy || 0), ease: p.ease };
  });
  pts.sort((a, b) => a.t - b.t);
  curPath = path(pts, () => 0.4);
  let prev = { x: 960, y: 540, s: 1 };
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

// ---------- state ----------
function show(node, on) {
  node.style.display = on ? '' : 'none';
  if (on && getComputedStyle(node).display === 'none') node.style.display = node.dataset.d || 'block';
}
const lastAt = (list, t, dflt) => { let v = dflt; for (const [a, x] of list) if (t >= a) v = x; return v; };
const typed = {};
for (const k in S.fields) typed[k] = typer(S.fields[k]);
const val = (k, t) => (typed[k] ? typed[k](t) : '');
const on = (n, t) => t >= (T[n] ?? 1e9);
const isWaiting = t => S.waits.some(w => between(t, w[0], w[1]));
let tabsKey = '';
function renderTabs(list, active) {
  $('#tabs').innerHTML = list.map((k, i) => {
    const P = PAGES[k];
    return `<div class="tab${i === active ? ' on' : ''}"><i class="fav" style="background:${P[3]}">${P[4]}</i><span class="ttl">${P[1]}</span><span class="x">&#215;</span></div>`;
  }).join('') + '<div class="plus">+</div>';
}

function state(t) {
  const blink = Math.floor(t * 1.9) % 2 === 0;
  const tl = lastAt(S.tabs, t, null), list = tl || ['vg'], ai = lastAt(S.tabs.map(([a, , i]) => [a, i]), t, 0);
  const tk = list.join(',') + ai;
  if (tk !== tabsKey) { renderTabs(list, ai); tabsKey = tk; }
  const P = PAGES[list[ai]];
  document.querySelectorAll('#page > .site').forEach(n => show(n, n.id === P[2]));
  $('#tabs .plus').classList.toggle('hot', between(t, T.urlFocus - 0.5, T.urlFocus));
  const gk = lastAt(S.game, t, 'home');
  // the chat input: the three letters are separate real screenshots
  const cl = val('chat', t).length;
  const shot = gk === 'disc3' && on('chatFocus', t) && cl ? `lol${Math.min(cl, 3) - 1}` : gk;
  SHOTS.forEach(k => show($(`#g-${k}`), k === shot));
  // address bar
  const urlEditing = between(t, T.urlFocus, T.urlOff);
  $('#f-url').textContent = urlEditing ? val('url', t) : P[0];
  $('#url').classList.toggle('focus', urlEditing);
  $('#urlCaret').style.visibility = urlEditing && (blink || val('url', t).length % 2) ? 'visible' : 'hidden';
  $('#vgScroll').style.transform = `translateY(${-scrollAt(t)}px)`;
  // notepad
  show($('#npw'), lastAt(S.np, t, false));
  $('#f-np').textContent = val('np', t);
  $('#npCaret').style.opacity = blink ? 1 : 0;
  // the guest
  const eyes = between(t, T.blink, T.blink + 0.14) || between(t, T.blink2, T.blink2 + 0.12) ? 'closed' : between(t, T.look, T.playA + 6) ? 'left' : 'open';
  if ($('#bot').dataset.e !== eyes) { drawBot($('#bot'), eyes); $('#bot').dataset.e = eyes; }
  // laptop clock
  const mm = t < T.hello ? 13 : t < T.cut - 8 ? 14 : 15;
  $('#clk').innerHTML = `Wed Dec 23<br>8:${mm} AM`;
}

async function render(t) {
  state(t);
  const c0 = camTrack(t), s = Math.max(1, c0.s);
  const fx = clamp(c0.x, 960 / s, 1920 - 960 / s), fy = clamp(c0.y, 540 / s, 1080 - 540 / s);
  const sh = noise(t * 0.6, 9) * 1.0;
  $('#world').style.transform = `translate(${960 + sh}px, ${540 + noise(t * 0.5, 4) * 0.8}px) scale(${s}) translate(${-fx}px, ${-fy}px)`;

  // the other machines
  const inOs = between(t, T.osA, T.back);
  show($('#others'), inOs);
  const blink = Math.floor(t * 1.9) % 2 === 0;
  if (inOs) {
    const i = Math.floor((t - T.osA) / OS_D);
    [0, 1, 2].forEach(k => show($(`#os${k + 1}`), k === i));
    if (i < 3) {
      const k = (t - T.osA - i * OS_D) / OS_D, sc = 1.0 + 0.015 * k;
      $(`#os${i + 1}`).style.transform = `translate(960px,540px) scale(${sc}) translate(-960px, -540px)`;
    }
    document.querySelectorAll('.oc').forEach(n => { n.style.opacity = blink ? 1 : 0; });
    const inM = t >= T.mosA;
    show($('#mos'), inM);
    if (inM) {
      const k = prog(t, T.mosA, T.back - 0.3, 'inOut');
      const sc = lerp(3.4, 1.0, k);
      // center tile -> whole wall
      const cx = lerp(MX / 2 + 3.5 * TW / 2, 960, k), cy = lerp(MY / 2 + 3.5 * TH / 2, 540, k);
      $('#mos').style.transform = `translate(960px,540px) scale(${sc}) translate(${-cx}px, ${-cy}px)`;
      $('#mosC').style.opacity = blink ? 1 : 0;
    }
  }

  // titles
  const inT = t >= T.tA;
  show($('#titles'), inT);
  if (inT) {
    const a = prog(t, T.tA + 0.2, T.tA + 1.2) * (1 - prog(t, T.tOut, T.tOut + 0.6));
    $('#titlecv').style.opacity = a;
    $('#tbc').style.opacity = 1 - prog(t, T.tOut, T.tOut + 0.6);
    $('#f-tbc').textContent = val('tbc', t);
    const card = (id, a0, a1, fin = 0.7, fout = 0.6) => {
      const o = prog(t, a0, a0 + fin) * (1 - prog(t, a1, a1 + fout));
      show($(id), between(t, a0, a1 + fout));
      $(id).style.opacity = o;
    };
    card('#play', T.playIn, T.playOut);
    card('#virus', T.virusIn, T.virusOut);
    card('#cta', T.ctaIn, T.ctaOut, 0.5);
    card('#src', T.srcIn, T.fadeA, 0.7, DUR - 0.1 - T.fadeA);
    $('#f-cta').textContent = val('cta', t);
    $('#ctaCaret').style.opacity = blink ? 1 : 0;
    const ve = between(t, T.virusIn + 2.6, T.virusIn + 2.75) ? 'closed' : 'open';
    if ($('#vbot').dataset.e !== ve) { drawBot($('#vbot'), ve); $('#vbot').dataset.e = ve; }
  }
  $('#fade').style.opacity = Math.max(1 - prog(t, 0, 1.4), prog(t, T.cut - 0.5, T.cut) * (1 - prog(t, T.tA, T.tA + 0.05)));

  // cursor
  const c = curPath(t);
  $('#cursor').style.transform = `translate(${c.x}px, ${c.y}px)`;
}

// ---------- audio ----------
const cues = [
  { at: 0, src: 'audio/sfx/room.wav', gain: -35, loop: true, dur: T.cut + 0.4, fade: 0.8 },
  { at: 0, src: 'audio/sfx/fan.wav', gain: -36, loop: true, dur: T.cut + 0.4, fade: 0.8 },
  // under the other machines and the long pause: a low, almost-not-there tone
  { at: T.osA - 1.2, src: 'audio/sfx/drone.wav', gain: -34, dur: T.know - T.osA + 2.2, fadein: 1.2, fade: 2, loop: true },
  // the titles: one soft low tone, then silence
  { at: T.tA, src: 'audio/sfx/drone.wav', gain: -33, dur: DUR - T.tA, fadein: 1.0, fade: 2.5, loop: true, filter: 'lowpass=f=900' },
  ...VO.map(([at, src]) => ({ at, src, gain: -3, vo: true })),
  ...S.sfx,
  ...S.clicks.map(at => ({ at, src: 'audio/sfx/click.wav', gain: -21 })),
  ...S.keys.sort((a, b) => a - b).filter((at, i, k) => !i || at - k[i - 1] > 0.065).map(at => ({ at, src: 'audio/sfx/tick.wav', gain: -27, rate: 0.7 })),
];
window.__cues = cues;

Scene.define({ duration: DUR, build, render, cues });
