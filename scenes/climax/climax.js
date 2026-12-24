// CLIMAX "51%": the program is one tenth of a percent away from talking to everyone at once.
// Then a man walks into a garage with an inflatable Santa and needs a free socket.
const { $, el, prog, track, typer, typerKeyTimes, path, noise, lerp, clamp, between } = E;
const LIME = '../../ref/limewire/LimeWire.png';

// ---------- director's script ----------
const S = { now: 0, pts: [], clicks: [], keys: [], cam: [], fields: {}, front: [], waits: [], sfx: [], wins: {}, gc: [], feed: [], max: [] };
const T = {}; window.__S = S; S.T = T;
const wait = d => { S.now += d; };
const mark = n => { T[n] = S.now; return S.now; };
const F = name => (S.fields[name] ||= []);
const hold = list => { const l = list[list.length - 1]; if (l && l.t < S.now - 0.02) list.push({ ...l, t: S.now }); };
const move = (tgt, dur = 0.55, o = {}) => { hold(S.pts); S.now += dur; S.pts.push({ t: S.now, tgt, ...o }); };
const click = (tgt, dur = 0.55, o = {}) => { if (tgt) move(tgt, dur, o); S.now += 0.06; S.clicks.push(S.now); S.now += 0.1; };
const type = (name, text, cps = 10, adv = true) => {
  const op = { at: S.now, type: text, cps };
  F(name).push(op);
  const ks = typerKeyTimes([op]);
  S.keys.push(...ks);
  if (adv) S.now = ks[ks.length - 1] + 0.05;
};
const set = (name, text) => F(name).push({ at: S.now, set: text });
// camera: target in desk px (or a selector), zoom s; zoom is interpolated in log space
const cam = (tgt, s, dur = 0.7, o = {}) => { S.cam.push([S.now, 'HOLD'], [S.now + dur, { tgt, s, ...o }, o.ease || 'inOut']); };
const front = id => S.front.push([S.now, id]);
const sfx = (src, gain, o = {}) => S.sfx.push({ at: S.now + (o.d || 0), src, gain, ...o });
const open = (id, v = true) => { (S.wins[id] ||= []).push([S.now, v]); if (v) front(id); };
const gc = (to, dur = 0.5, d = 0) => S.gc.push([S.now + d, to, dur]);
const feed = (clip, from, len, d = 0) => { S.feed.push([S.now + d, clip, from, len]); return S.now + d; };
const maxi = (v, dur = 0.22) => S.max.push([S.now, v, dur]);
const tick = (d = 0, r = 1) => sfx('audio/sfx/tick.wav', -27, { d, rate: r });

// ---------- A: from far away, thousands of screens; in the middle, ours ----------
S.pts.push({ t: 0, tgt: { x: 560, y: 250 } });
S.wins.gc = [[0, true]];
S.front.push([0, 'gc']);
S.cam.push([0, { tgt: { x: 400, y: 300 }, s: 0.024 }, 'linear']);
gc(49.9, 0.01);
wait(0.6);
cam('#gcN|0.5|0.6', 1.7, 6.2, { ease: 'inOut' });
gc(50.0, 1.2, 1.0);
gc(50.1, 0.5, 4.6); tick(4.6, 0.7);
wait(6.3);
mark('vo1');                                  // "Almost there. Then everyone will talk to me. All of them. At once."
cam('#gcN|0.5|0.55', 2.25, 5.6, { ease: 'linear' });
gc(50.2, 0.4, 1.3); tick(1.3, 0.75);
gc(50.4, 0.6, 2.4); tick(2.4, 0.8); tick(2.7, 0.82);
gc(50.5, 0.4, 4.0); tick(4.0, 0.85);
gc(50.6, 0.5, 5.1); tick(5.1, 0.9);
wait(5.9);

// ---------- B: in a corner a window blinks: the garage camera ----------
mark('camOpen');
open('cam');
front('gc');                                  // it pops up behind the program's attention
sfx('audio/sfx/msg.wav', -26);
cam('@desk', 1.08, 0.9);
wait(0.4);
mark('f12'); feed('v12', 0, 8.2);             // the door goes up, Danny ducks in with the Santa
wait(0.9);
cam('#feedBox|0.5|0.5', 2.3, 2.0, { ease: 'inOut' });
wait(2.0);
cam('#feedBox|0.5|0.5', 2.75, 5.0, { ease: 'linear' });
wait(5.0);
// ---------- C: 50.8%, then the cursor goes for the window ----------
mark('g508');
cam('#gcN|0.5|0.5', 1.55, 0.55, { ease: 'snap' });
feed('v13a', 0, 2.6, T.f12 + 8.2 - S.now);
wait(0.55);
gc(50.8, 0.5, 0.05);
tick(0.05, 1.05);
sfx('audio/sfx/riser.wav', -29, { d: -0.6 });
wait(1.05);
mark('rush');
click('#camMax|0.5|0.5', 0.32, { ease: 'snap' });
front('cam');
maxi(true);
sfx('audio/sfx/whoosh.wav', -27, { d: -0.05 });
cam('#feedBox|0.5|0.5', 1920 / 1.8 / 790, 0.45, { ease: 'out' });
move({ x: 640, y: 592 }, 0.6, { ease: 'out' });
feed('v13b', 0, 4.67, T.f12 + 8.2 + 2.6 - S.now);
S.now = T.f12 + 8.2 + 2.6 + 4.67;            // he finds the socket, then sees the screen glowing

// ---------- D: DANNY WAIT ----------
mark('np');
open('np');
set('np', '');
S.pts.push({ t: S.now, tgt: { x: 430, y: 300 } });
cam('@desk', 1.0, 0.01);
wait(0.25);
type('np', 'DANNY WAIT', 8.5);
mark('npDone');
cam({ x: 330, y: 200 }, 1.22, 5.4, { ease: 'linear' });
wait(0.3);
mark('fred');                                 // "DANNY. PLEASE. DO NOT."
wait(5.2);

// ---------- E: the camera again; Danny talks to the screen ----------
mark('camBack');
click(null);
maxi(false, 0.01);
front('cam');
sfx('audio/sfx/click.wav', -24);
cam('#feedBox|0.5|0.5', 3.0, 0.5, { ease: 'out' });
wait(0.25);
mark('f14'); feed('v14', 0, 10);
wait(6.35);
type('np', '\nPLEASE', 7, false);             // behind the camera window, the program keeps typing
wait(1.7);
cam('@desk', 1.0, 1.6, { ease: 'inOut' });
type('np', '\nPLEASE', 9, false);
wait(1.95);
mark('f15'); feed('v15', 0, 1.0);
wait(1.0);

// ---------- F: the plug ----------
mark('off');                                  // the CRT folds into a line, a dot, black
wait(0.95);
mark('black');
wait(0.45);
mark('mosOff');                               // every other screen in the world, right after
cam('@desk', 0.045, 0.01, { ease: 'linear' });
wait(1.15);
mark('mosDark');
wait(0.55);
mark('silence');
wait(3.4);
mark('hiss');                                 // from the dark: the Santa filling with air
wait(6.0);
const DUR = S.now;

// ---------- layout ----------
const CRTX = 240, K = 1.8;
const measureIn = (rootSel, baseW) => spec => {
  if (typeof spec === 'object') return spec;
  if (spec === '@desk') return { x: 400, y: 300 };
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
const VAR = [];
const CAM_SMALL = { x: 528, y: 368, w: 264 };
const CAM_MAX = { x: 0, y: 0, w: 800 };

function makeScreen(v) {
  const c = document.createElement('canvas');
  c.width = 160; c.height = 120;
  const g = c.getContext('2d');
  const r = k => E.rand(v * 13.1 + k);
  const h1 = Math.floor(r(1) * 360), h2 = (h1 + 40 + r(2) * 140) % 360;
  const gr = g.createLinearGradient(0, 0, 160 * r(3), 120);
  gr.addColorStop(0, `hsl(${h1},${40 + r(4) * 40}%,${25 + r(5) * 35}%)`);
  gr.addColorStop(1, `hsl(${h2},${40 + r(6) * 40}%,${10 + r(7) * 30}%)`);
  g.fillStyle = gr; g.fillRect(0, 0, 160, 120);
  const nw = Math.floor(r(8) * 3);
  for (let i = 0; i < nw; i++) {
    const x = 8 + r(10 + i) * 70, y = 8 + r(20 + i) * 46, w = 46 + r(30 + i) * 60, hh = 30 + r(40 + i) * 40;
    g.fillStyle = r(50 + i) > 0.5 ? '#f3f3f3' : '#24262b'; g.fillRect(x, y, w, hh);
    g.fillStyle = r(50 + i) > 0.5 ? '#d9d9d9' : '#33363c'; g.fillRect(x, y, w, 5);
    g.fillStyle = r(50 + i) > 0.5 ? '#c9c9c9' : '#4a4d55';
    for (let l = 0; l < 4; l++) g.fillRect(x + 5, y + 10 + l * 6, w * (0.4 + r(60 + i * 4 + l) * 0.5), 2);
  }
  g.fillStyle = r(70) > 0.5 ? 'rgba(15,15,25,.85)' : 'rgba(230,230,235,.8)';
  if (r(71) > 0.35) g.fillRect(0, 112, 160, 8); else g.fillRect(54, 110, 52, 8);
  // the little guest in the corner of every screen
  const bot = ICONS.bot.trim().split('\n').map(s => s.trim());
  bot.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    g.fillStyle = ch === 'k' ? '#0d1a05' : ch === 'b' ? '#3a8a10' : '#9bff3c';
    g.fillRect(140 + x, 92 + y, 1, 1);
  }));
  return c;
}

async function build() {
  const icons = $('#icons');
  [['computer', 'My Computer'], ['recycle', 'Recycle Bin'], ['folder', 'My Music'], ['folder', 'pics 2005'], ['LIME', 'LimeWire'], ['doc', 'homework_FINAL_final.doc'], ['folder', 'GAME'], ['NV', 'not_virus.exe']]
    .forEach(([ic, label], i) => icons.append(el('div', { class: 'icon', style: { left: '6px', top: `${10 + i * 66}px` } },
      el('div', { class: 'img', html: ic === 'LIME' ? `<img src="${LIME}" width="32" height="32" style="display:block">` : ic === 'NV' ? px(ICONS.lime, 2) : icon(ic) }), el('div', {}, el('span', { class: 'lbl' }, label)))));
  $('#startico').innerHTML = icon('start', 2);
  $('#spk').innerHTML = icon('speaker', 1.4);
  $('#taskGc').innerHTML = `${px(ICONS.lime, 1)}GLOBAL CONSENSUS`;
  $('#taskNp').innerHTML = `${icon('notepad', 1)}plan.txt - Notepad`;
  $('#taskCam').innerHTML = `${icon('computer', 1)}garage_cam (192.1...`;
  $('#cArrow').innerHTML = CURSOR_ARROW;
  $('#cWait').innerHTML = CURSOR_WAIT;
  Object.assign($('#heart').style, { left: `${CRTX}px`, top: '0px', width: `${800 * K}px`, height: `${600 * K}px` });
  for (let v = 0; v < 48; v++) VAR.push(makeScreen(v));

  await Promise.all([...document.querySelectorAll('img')].map(i => (i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))));
  const vids = [...document.querySelectorAll('video')];
  await Promise.all(vids.map(v => (v.readyState >= 2 ? 0 : new Promise(r => v.addEventListener('loadeddata', r, { once: true })))));

  const at = (t, spec) => { state(t); return measureEl(spec); };
  const pts = S.pts.map(p => {
    const q = at(p.t, p.tgt);
    return { t: p.t, x: q.x + (p.dx || 0), y: q.y + (p.dy || 0), ease: p.ease };
  });
  pts.sort((a, b) => a.t - b.t);
  curPath = path(pts, () => 0.4);
  let prev = { x: 400, y: 300, ls: 0 };
  const keys = [];
  for (const [t, v, ez] of S.cam) {
    if (v === 'HOLD') { if (!keys.length || t > keys[keys.length - 1][0] + 1e-6) keys.push([t, prev, 'linear']); continue; }
    // measure where the target will be when the move ends (windows may still be animating at its start)
    const q = at(t, v.tgt);
    prev = { x: q.x + (v.dx || 0), y: q.y + (v.dy || 0), ls: Math.log(v.s) };
    keys.push([t, prev, ez]);
  }
  keys.sort((a, b) => a[0] - b[0]);
  camTrack = track(keys);
  state(0);
}

// ---------- helpers ----------
function show(node, on) {
  node.style.display = on ? '' : 'none';
  if (on && getComputedStyle(node).display === 'none') node.style.display = node.dataset.d || 'block';
}
const lastAt = (list, t, dflt) => { let v = dflt; for (const [a, x] of list) if (t >= a) v = x; return v; };
const typed = {};
for (const k in S.fields) typed[k] = typer(S.fields[k]);
const val = (k, t) => (typed[k] ? typed[k](t) : '');
const on = (n, t) => t >= (T[n] ?? 1e9);
const consensus = t => {
  let v = 49.9;
  for (const [a, to, d] of S.gc) { if (t < a) break; v = lerp(v, to, E.ease.out(clamp((t - a) / d))); }
  return v;
};
const SCREENS = 2097152;
const maxK = t => {
  let k = 0;
  for (const [a, v, d] of S.max) { if (t < a) break; k = v ? prog(t, a, a + d, 'out') : 1 - prog(t, a, a + d, 'out'); }
  return k;
};
const feedAt = t => { let f = null; for (const x of S.feed) if (t >= x[0]) f = x; return f; };

function state(t) {
  const top = lastAt(S.front, t, 'gc');
  const order = S.front.filter(([a]) => t >= a).map(([, id]) => id);
  ['gc', 'np', 'cam'].forEach(id => {
    const w = $(`#${id}`);
    show(w, lastAt(S.wins[id] || [], t, false));
    const z = order.lastIndexOf(id);
    w.style.zIndex = id === top ? 40 : 10 + Math.max(0, z);
    w.querySelector('.title-bar').classList.toggle('inactive', id !== top);
  });
  for (const [id, tk] of [['gc', 'taskGc'], ['np', 'taskNp'], ['cam', 'taskCam']]) {
    show($(`#${tk}`), lastAt(S.wins[id] || [], t, false));
    $(`#${tk}`).classList.toggle('on', top === id);
  }
  const blink = Math.floor(t * 2.2) % 2 === 0;

  // consensus window
  const c = consensus(t);
  $('#gcN').textContent = `${c.toFixed(1)}%`;
  $('#gcBarF').style.width = `calc(${c}% - 4px)`;
  $('#gcS').textContent = Math.floor(SCREENS * (0.9 + 0.1 * clamp(t / 30))).toLocaleString('en-US');
  $('#gcA').textContent = Math.floor(SCREENS * (0.9 + 0.1 * clamp(t / 30)) * c / 100).toLocaleString('en-US');
  $('#gcRate').textContent = on('g508', t) ? '' : '+0.1% / 3 sec';
  const N = 60, pts = [];
  for (let i = 0; i <= N; i++) {
    const ti = Math.min(t, T.off) * i / N;
    pts.push(`${(i / N * 440).toFixed(1)},${(52 - (consensus(ti) - 49.6) / 1.6 * 50).toFixed(1)}`);
  }
  $('#gcLine').setAttribute('points', pts.join(' '));

  // garage camera window: small in the corner, or maximized
  const mk = maxK(t);
  const W = lerp(CAM_SMALL.w, CAM_MAX.w, mk);
  Object.assign($('#cam').style, { left: `${lerp(CAM_SMALL.x, CAM_MAX.x, mk)}px`, top: `${lerp(CAM_SMALL.y, CAM_MAX.y, mk)}px`, width: `${W}px` });
  const fw = W - 2 * 3 - 4, fh = fw * 9 / 16;
  Object.assign($('#feedBox').style, { width: `${fw}px`, height: `${fh}px` });
  $('#feed').style.transform = `scale(${fw / 1280})`;
  $('#cam .window-body').style.height = mk > 0.99 ? `${572 - 26}px` : '';
  const motion = on('camOpen', t) && !on('rush', t);
  $('#camTb').classList.toggle('inactive', !(top === 'cam' || (motion && blink)));
  $('#camMot').classList.toggle('on', on('camOpen', t) && blink);
  $('#camTxt').textContent = on('rush', t) ? 'live  |  watching' : 'live';

  // notepad
  $('#f-np').textContent = val('np', t);
  $('#npCaret').style.visibility = top === 'np' || on('camBack', t) ? (blink || between(t, T.np, T.npDone) ? 'visible' : 'hidden') : 'hidden';
}

const tc = t => {
  const s = 23 * 3600 + 47 * 60 + 6 + Math.max(0, t - (T.camOpen ?? 0));
  const hh = Math.floor(s / 3600) % 24, mm = Math.floor(s / 60) % 60, ss = Math.floor(s) % 60;
  return `12-22-2026  ${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
};

async function render(t) {
  state(t);
  const cm = camTrack(t), s = Math.exp(cm.ls);
  const fx = CRTX + K * cm.x, fy = K * cm.y;
  const shake = noise(t * 0.7, 9) * 0.8 * Math.min(1, s);
  const tx = 960 + shake - s * fx, ty = 540 - s * fy;
  $('#world').style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
  $('#fade').style.opacity = 1 - prog(t, 0, 1.4);
  $('#desk').style.filter = `brightness(${0.84 + noise(t * 3, 3) * 0.025}) contrast(1.05) saturate(1.1)`;

  // the live feed
  const f = feedAt(t);
  ['v12', 'v13a', 'v13b', 'v14', 'v15'].forEach(id => show($(`#${id}`), f && f[1] === id));
  if (f) await E.seekVideo($(`#${f[1]}`), clamp(f[2] + t - f[0], f[2], f[2] + f[3] - 0.034));
  $('#ovTime').textContent = tc(t);
  $('#ovRec i').style.visibility = Math.floor(t * 1.25) % 2 === 0 ? 'visible' : 'hidden';

  // the plug: CRT folds into a line, then a dot, then nothing
  const off = t - (T.off ?? 1e9);
  let ky = 1, kx = 1, br = 1;
  if (off >= 0) {
    ky = Math.max(0.004, 1 - E.ease.in(clamp(off / 0.13)));
    kx = off < 0.2 ? 1 : Math.max(0.006, 1 - E.ease.out(clamp((off - 0.2) / 0.22)));
    br = 1 + 6 * clamp(off / 0.1);
  }
  const dotA = off < 0 ? 1 : off < 0.45 ? 1 : 1 - clamp((off - 0.45) / 0.45);
  $('#crt').style.transform = `translate(${400 * K}px, ${300 * K}px) scale(${K * kx}, ${K * ky}) translate(-400px, -300px)`;
  $('#crt').style.filter = off >= 0 ? `brightness(${br}) contrast(${1 + 2 * clamp(off / 0.15)})` : '';
  $('#crt').style.opacity = off >= 0 ? dotA : 1;
  $('#flash').style.opacity = off >= 0 ? clamp((off - 0.08) / 0.05) : 0;
  $('#crt').style.borderRadius = off >= 0.2 ? '50%' : '14px';
  const dead = t >= T.black;
  $('#crtc').style.visibility = dead ? 'hidden' : 'visible';
  $('#heart').style.opacity = dead ? 0 : clamp(1.3 - s) * 1;

  // the wall of screens
  const g = $('#mos').getContext('2d');
  g.fillStyle = '#030303'; g.fillRect(0, 0, 1920, 1080);
  const showMos = !between(t, T.off, T.mosOff) && t < T.silence;
  if (showMos) {
    const L = tx + s * CRTX, Tp = ty, w = 1440 * s, h = 1080 * s;
    const gap = Math.max(0.8, w * 0.035), pw = w + gap, ph = h + gap;
    const i0 = Math.floor(-L / pw) - 1, i1 = Math.ceil((1920 - L) / pw) + 1;
    const j0 = Math.floor(-Tp / ph) - 1, j1 = Math.ceil((1080 - Tp) / ph) + 1;
    const c = consensus(t) / 100;
    const darkK = on('mosDark', t) ? 1 : 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      if (i === 0 && j === 0) continue;
      const x = L + i * pw, y = Tp + j * ph;
      if (x > 1920 || y > 1080 || x + w < 0 || y + h < 0) continue;
      const r = E.rand(i * 31.7 + j * 7.3 + 5);
      // the screens go out together, give or take a few frames
      const outAt = (T.mosDark ?? 1e9) + E.rand(i * 3.1 + j * 17.9) * 0.16;
      if (t >= outAt + 0.09) continue;
      const vi = Math.floor(r * 48);
      const d = Math.hypot(x + w / 2 - 960, y + h / 2 - 540) / 1100;
      g.globalAlpha = (0.5 + 0.5 * clamp(1.2 - d)) * (0.93 + 0.07 * noise(t * 2 + r * 9, r * 50));
      if (t >= outAt) {
        g.globalAlpha = 1;
        const k = (t - outAt) / 0.09;
        g.fillStyle = '#e8ffe0';
        g.fillRect(x, y + h / 2 - h * (1 - k) * 0.04, w, Math.max(1, h * (1 - k) * 0.08));
        continue;
      }
      g.drawImage(VAR[vi], x, y, w, h);
      // the ones that already agree wear its colour
      if (E.rand(i * 9.7 + j * 4.1 + 2) < c) {
        g.strokeStyle = 'rgba(156,255,60,.85)'; g.lineWidth = Math.max(1, w * 0.03);
        g.strokeRect(x + g.lineWidth / 2, y + g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth);
      }
    }
    g.globalAlpha = 1;
    void darkK;
  }

  // cursor
  const cp = curPath(t);
  $('#cursor').style.transform = `translate(${cp.x}px, ${cp.y}px)`;
  show($('#cArrow'), true);
  show($('#cWait'), false);
}

// ---------- audio ----------
const vo = (src, at, gain = -2, filter) => ({ at, src, gain, vo: true, ...(filter ? { filter } : {}) });
const SPK = 'highpass=f=160,lowpass=f=7000';
const CCTV = 'highpass=f=140,lowpass=f=7200';
const HOUSE = 'highpass=f=220,lowpass=f=2300,aecho=0.8:0.5:35:0.22';
const cues = [
  { at: 0, src: 'audio/sfx/room.wav', gain: -35, loop: true, dur: T.off, fade: 0.12 },
  { at: 0, src: 'audio/sfx/fan.wav', gain: -36, loop: true, dur: T.off + 0.35, fade: 0.35 },
  { at: 0, src: 'audio/sfx/drone.wav', gain: -30, loop: true, dur: T.off, fadein: 1.5, fade: 0.1 },
  vo('audio/vo/climax/ai_warm.wav', T.vo1 + 0.1, -1),
  // the garage, heard through the camera's microphone
  { at: T.f12, src: 'gen/climax/v12.mp4', gain: -15, dur: 8.2, mute: [[5.85, 7.9]], filter: CCTV, fade: 0.2 },
  { at: T.f12 + 8.2, src: 'gen/climax/v13a.mp4', gain: -12, dur: 2.6, filter: CCTV },
  { at: T.f12 + 10.8, src: 'gen/climax/v13b.mp4', gain: -12, dur: 4.67, filter: CCTV, fade: 0.15 },
  { at: T.f15, src: 'gen/climax/v15.mp4', gain: -12, dur: 1.0, filter: CCTV },
  vo('audio/vo/climax/tasha.mp3', T.f12 + 2.5, 11, HOUSE),
  vo('audio/vo/climax/danny_onit.mp3', T.f12 + 6.0, -2, CCTV),
  vo('audio/vo/climax/fred_please.wav', T.fred, -1, SPK),
  vo('audio/vo/climax/danny14.mp3', T.f14, -3, CCTV),
  // the plug
  { at: T.off - 0.02, src: 'audio/sfx/gen/climax/crt_off2.mp3', gain: 4 },
  { at: T.mosDark - 0.05, src: 'audio/sfx/gen/climax/grid_off2.mp3', gain: -19, fade: 0.4, dur: 1.0 },
  { at: T.hiss, src: 'audio/sfx/gen/climax/santa_hiss1.mp3', gain: -27, fadein: 1.2, fade: 1.6, dur: 6.0 },
  ...S.sfx,
  ...S.clicks.map(at => ({ at, src: 'audio/sfx/click.wav', gain: -21 })),
  ...S.keys.sort((a, b) => a - b).filter((at, i, k) => !i || at - k[i - 1] > 0.065).map(at => ({ at, src: 'audio/sfx/tick.wav', gain: at > T.camBack ? -31 : -27, rate: 0.7 })),
];
window.__cues = cues;

Scene.define({ duration: DUR, build, render, cues });
