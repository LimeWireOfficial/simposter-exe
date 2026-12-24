// PROLOGUE "THE GARAGE": Danny's live stream, he finds and boots his 2004 PC.
// It is a live stream, so it is ONE unbroken take (gen/prologue3/oner.mp4, built by tools/oner.py):
// every Wan clip starts on the previous clip's last frame, in one garage (cast/sheets/loc_workbench);
// d2 is also pinned to c2b[256] as its last frame so Danny keeps the same face across the take.
// Voices are re-voiced into the cast voices (STS) — the clips' own audio is never mixed in.
// The take ends with the phone held at the dark CRT; from its last frame the BIOS screen is
// composited into the measured glass, moves with the hand, and the push-in straightens it
// into the exact Act 1 frame for a match cut.
const { $, el, prog, noise, rand, lerp } = E;

// clip offsets on the timeline, as printed by tools/oner.py
const C1 = 0, C2 = 9.967, C2B = 19.933, WHIP = 22.933, D1 = 25.567, E1 = 33.567, D2 = 37.467, D3 = 47.333, C5 = 47.0;
const INS = 56.933;                       // the take's last frame, held by hand
const TUBE = INS + 0.45;                // CRT picture comes up (warm-up after the button at C5+6.2)
const P0 = 4.4;                         // POST seconds already elapsed when the tube shows
const DUR = TUBE + 10.4 - P0;           // Act 1 opens on POST at 10.4
const ZOOM_A = DUR - 2.6;

// CRT glass corners in oner_last.png (720x1280, ORB homography from f4), shown 608 px wide
const K = 608 / 720, PHONE_X = 656;
const QUAD = [[161.4, 411.5], [562.6, 409.3], [564.3, 733.2], [163.1, 734.4]].map(([x, y]) => [x * K, y * K]);
const HC = [304, 540];
// Act 1 opens with the 800x600 desktop at left 240, scale 1.8
const TARGET = [[240, 0], [1680, 0], [1680, 1080], [240, 1080]];

const COMMENTS = [
  [0.8, null, 'mike_t joined'], [1.9, 'mike_t', 'bro that garage is a crime scene'],
  [3.6, null, 'jenny.k joined'], [9.0, 'tashareyes', 'TWO DAYS, DANNY'], [10.4, 'jenny.k', 'hi danny!!'],
  [10.9, 'mike_t', 'is that a ghost'], [13.2, null, 'dad_of_3 joined'], [15.6, 'dad_of_3', 'beige. BEIGE.'],
  [18.2, 'jenny.k', 'omg the keyboard'], [23.6, 'mike_t', 'motion sickness'],
  [24.6, 'kev_cursed', 'did u have limewire'],
  [33.9, 'jenny.k', 'lmaooo'], [34.6, 'mike_t', 'he WAS limewire'],
  [37.4, 'mike_t', 'THE FAN'], [38.5, 'jenny.k', 'its alive'], [42.5, 'tashareyes', 'DANNY THE BREAKER'],
  [44.8, 'kev_cursed', 'one computer lol'], [46.5, 'kev_cursed', 'MONITOR DANNY'],
  [53.8, 'dad_of_3', 'i can smell this screen'], [55.8, 'kev_cursed', 'BOOT IT'],
];
const AVA = { mike_t: '#3b82f6', tashareyes: '#e11d74', 'jenny.k': '#a855f7', dad_of_3: '#f59e0b', kev_cursed: '#10b981' };
const HEARTS = [2.4, 6.3, 6.6, 11.8, 12.1, 16.0, 21.0, 27.5, 33.9, 34.2, 37.6, 43.2, 48.6, 54.2, 54.5];

let rows = [], hearts = [], post;

// homography: unit square -> quad, as a CSS matrix3d for an element of size w x h
function quadMatrix(w, h, q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den, hh = (dx1 * sy - sx * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, c = x0;
  const d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0;
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${hh / h},0,0,1,0,${c},${f},0,1)`;
}

async function build() {
  $('#ava').style.backgroundImage = 'url(../../cast/sm/danny.jpg)';
  const box = $('#comments');
  rows = COMMENTS.map(([at, who, txt]) => {
    const n = who
      ? el('div', { class: 'c' }, el('div', { class: 'a', style: { background: AVA[who] } }), el('div', {}, el('b', {}, who), txt))
      : el('div', { class: 'c join' }, txt);
    box.append(n);
    return [at, n];
  });
  const hb = $('#hearts');
  hearts = HEARTS.map((at, i) => {
    const h = el('div', { class: 'heart', html: `<svg width="34" height="34" viewBox="0 0 24 24"><path fill="${['#fe2c55', '#ff7aa2', '#ffd1dc'][i % 3]}" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.2 0 3.6 1.2 5.3 3.1 1.7-1.9 3.1-3.1 5.3-3.1 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>` });
    hb.append(h);
    return [at, h, rand(i + 3)];
  });
  post = POST.make($('#glass'));
}

// handheld drift of the insert: [dx, dy, rotation rad, scale]; settles as the push-in starts
function hand(t) {
  const calm = 1 - E.ease.inOut(prog(t, ZOOM_A, ZOOM_A + 1.6));
  const a = calm * E.ease.inOut(prog(t, INS, INS + 0.8));
  return [a * 7 * (noise(t * 0.9, 1) - 0.5) * 2, a * 6 * (noise(t * 1.1, 2) - 0.5) * 2,
          a * 0.007 * (noise(t * 0.7, 3) - 0.5) * 2, 1 + 0.03 * E.ease.inOut(prog(t, INS, INS + 0.8))];
}
const applyHand = ([dx, dy, r, s], [x, y]) => {
  const u = x - HC[0], v = y - HC[1];
  return [HC[0] + s * (u * Math.cos(r) - v * Math.sin(r)) + dx, HC[1] + s * (u * Math.sin(r) + v * Math.cos(r)) + dy];
};

async function render(t) {
  const insert = t >= INS;
  const v = $('#v1');
  v.style.display = insert ? 'none' : 'block';
  $('#insw').style.display = insert ? 'block' : 'none';
  if (!insert) await E.seekVideo(v, t);
  const wx = 0, whip = 0;

  const H = hand(t);
  const hT = `translate(${H[0]}px, ${H[1]}px) rotate(${H[2]}rad) scale(${H[3]})`;
  $('#insw').style.transform = hT;

  const g = $('#bg').getContext('2d');
  g.filter = 'blur(10px) brightness(0.45) saturate(1.2)';
  if (insert) g.drawImage($('#ins'), 0, 1280 * 0.2, 720, 720 * 9 / 16, -20, -20, 520, 310);
  else g.drawImage(v, 0, v.videoHeight * 0.2, v.videoWidth, v.videoWidth * 9 / 16, -20, -20, 520, 310);

  // live UI
  $('#viewers').textContent = t < 3 ? '7' : t < 13 ? '8' : t < 25 ? '9' : t < 37 ? '11' : '12';
  const shown = rows.filter(([at]) => t >= at);
  rows.forEach(([at, n]) => {
    const i = shown.findIndex(s => s[1] === n);
    const vis = i >= 0 && i >= shown.length - 6;
    n.style.display = vis ? '' : 'none';
    if (vis) {
      const k = E.ease.out(prog(t, at, at + 0.3));
      n.style.opacity = (i === shown.length - 6 ? 0.45 : 1) * k;
      n.style.transform = `translateY(${(1 - k) * 14}px)`;
    }
  });
  hearts.forEach(([at, h, r]) => {
    const k = (t - at) / 2.2;
    h.style.display = k >= 0 && k < 1 ? '' : 'none';
    if (k >= 0 && k < 1) {
      h.style.left = `${520 + Math.sin(k * 5 + r * 6) * 18 + r * 20}px`;
      h.style.top = `${980 - k * 420}px`;
      h.style.opacity = 1 - k;
      h.style.transform = `scale(${0.6 + k * 0.6}) rotate(${(r - 0.5) * 40}deg)`;
    }
  });
  $('#ui').style.opacity = 1 - prog(t, ZOOM_A - 0.4, ZOOM_A + 0.5);

  // push into the glass: scale about the screen centre
  const z = E.ease.inOut(prog(t, ZOOM_A, DUR - 0.25));
  const gc = applyHand(H, [(QUAD[0][0] + QUAD[2][0]) / 2, (QUAD[0][1] + QUAD[2][1]) / 2]);
  const cx = PHONE_X + gc[0], cy = gc[1];
  const s = 1 + z * 4.2;
  const fx = lerp(cx, 960, z), fy = lerp(cy, 540, z);
  const W = { s, tx: fx - cx * s, ty: fy - cy * s };
  $('#world').style.transform = `translate(${W.tx}px, ${W.ty}px) scale(${s})`;

  // composited CRT image, locked to the glass of the insert
  const p = t - TUBE;
  const tube = !insert || p < 0 ? 0 : Math.min(1, p / 0.5) * (0.93 + 0.07 * noise(t * 7, 5));
  const proj = QUAD.map(pt => applyHand(H, pt)).map(([x, y]) => [(PHONE_X + x + wx) * W.s + W.tx, y * W.s + W.ty]);
  const k = E.ease.inOut(prog(t, DUR - 1.2, DUR - 0.25));
  const q = proj.map(([x, y], i) => [lerp(x, TARGET[i][0], k), lerp(y, TARGET[i][1], k)]);
  $('#screen').style.transform = quadMatrix(800, 600, q);
  $('#screen').style.opacity = tube;
  $('#screen').style.filter = `blur(${(0.7 / Math.max(1, s * 0.6) + whip * 6).toFixed(2)}px) brightness(${1.1 - 0.1 * k})`;
  $('#glass').style.borderRadius = `${lerp(44, 14, k)}px`;
  if (p >= 0) POST.draw(post, P0 + p);
  $('#spill').style.transform = hT;
  $('#spill').style.opacity = tube * (0.85 + 0.15 * noise(t * 3, 9)) * (1 - z);
  // the garage falls away under the straightened screen so Act 1 starts on the same frame
  $('#world').style.opacity = $('#bg').style.opacity = 1 - prog(t, DUR - 0.7, DUR - 0.2);
  $('#flash').style.opacity = 0;
}

const room = 'aecho=0.8:0.6:23|41:0.16|0.09';
const near = 'aecho=0.8:0.5:15:0.08';      // phone at arm's length
const cues = [
  { at: 0, src: 'audio/sfx/room.wav', gain: -35, dur: DUR, fade: 1 },
  { at: C1, src: 'audio/prologue3/c1_danny.mp3', gain: 0, vo: true, filter: near },
  // sheet comes off at C2+1.6
  { at: C2, src: 'audio/prologue3/c2_danny.mp3', gain: 0, vo: true, filter: near },
  { at: C2 + 1.5, src: 'audio/sfx/cloth.wav', gain: -24 },
  // "hold on, let me put you guys up here" — phone swung onto the shelf, then he scoots the stool in
  { at: C2B, src: 'audio/prologue3/c2b_danny.mp3', gain: 0, vo: true, filter: near, dur: 3.0, fade: 0.1 },
  { at: WHIP - 0.08, src: 'audio/sfx/whoosh.wav', gain: -24 },
  { at: WHIP + 0.3, src: 'audio/sfx/tick.wav', gain: -26 },
  { at: 23.6, src: 'audio/sfx/steps.wav', gain: -30 },
  // d1: reads Kev's comment — "I was LimeWire"
  { at: D1, src: 'audio/prologue3/d1_danny.mp3', gain: 0, vo: true, filter: room, dur: 8.0, fade: 0.08 },
  // e1: leans right to the tower under the bench, presses its power button at 2.7 (light comes on)
  { at: E1, src: 'audio/prologue3/e1_danny.mp3', gain: 0, vo: true, filter: room, dur: 7.93, fade: 0.08 },
  { at: E1 + 2.7, src: 'audio/sfx/click.wav', gain: -18 },
  { at: E1 + 2.8, src: 'audio/sfx/spinup.wav', gain: -19 },
  { at: E1 + 3.6, src: 'audio/sfx/hdd_long.wav', gain: -25 },
  { at: E1 + 4.3, src: 'audio/sfx/fan.wav', gain: -35, dur: DUR - E1 - 4.3, fadein: 0.8, loop: true },
  // d2 from clip frame 121: Danny re-voiced; Tasha's yell from the house cut out of his track and re-voiced as her
  { at: D2 + 4.033, offset: 4.033, src: 'audio/prologue3/d2_danny.mp3', gain: 0, vo: true, filter: room, mute: [[3.98, 5.86]] },
  { at: D2 + 4.0, src: 'audio/prologue2/s3b_tasha.mp3', dur: 1.9, gain: -3, vo: true,
    filter: 'lowpass=f=1700,highpass=f=200,aecho=0.8:0.6:60|95:0.25|0.12' },
  { at: D2 + 7.4, src: 'audio/sfx/hdd_soft.wav', gain: -25 },
  // d3: "Monitor. Duh." — stands, grabs the phone off the shelf, swings it down at the monitor
  { at: D3, src: 'audio/prologue3/d3_danny.mp3', gain: 0, vo: true, filter: room, dur: 3.7, fade: 0.1 },
  { at: D3 + 3.0, src: 'audio/sfx/steps.wav', gain: -32 },
  { at: 51.73, src: 'audio/sfx/whoosh.wav', gain: -25 },
  // c5: presses the monitor's button at 6.2
  { at: C5 + 6.2, src: 'audio/sfx/click.wav', gain: -20 },
  { at: C5 + 6.3, src: 'audio/sfx/degauss.wav', gain: -18 },
  { at: C5 + 6.4, src: 'audio/sfx/crt_on.wav', gain: -27 },
  { at: TUBE + 2.2, src: 'audio/sfx/hdd_soft.wav', gain: -24 },
  { at: DUR - 0.5, src: 'audio/sfx/glitch.wav', gain: -28 },
];

Scene.define({ duration: DUR, build, render, cues });
