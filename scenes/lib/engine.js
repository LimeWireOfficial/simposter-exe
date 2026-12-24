// Deterministic timeline engine: every visual is a pure function of t (seconds).
// A scene calls Scene.define({duration, build, render, cues}) and the capture tool
// drives window.__render(t) frame by frame.

const E = {};

E.clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
E.lerp = (a, b, k) => a + (b - a) * k;
E.ease = {
  linear: k => k,
  in: k => k * k * k,
  out: k => 1 - Math.pow(1 - k, 3),
  inOut: k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  snap: k => 1 - Math.pow(1 - k, 6),
  step: k => (k < 1 ? 0 : 1),
};
E.prog = (t, a, b, ease = 'linear') => E.ease[ease](E.clamp((t - a) / (b - a)));
E.between = (t, a, b = Infinity) => t >= a && t < b;

const hash = n => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
E.rand = hash;
// seeded value noise, smooth in t, range -1..1
E.noise = (t, seed = 0) => {
  const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
  return E.lerp(hash(i + seed * 101), hash(i + 1 + seed * 101), u) * 2 - 1;
};

// keyframe track: [[t, value, ease?], ...]; value may be a number or {k: number}
E.track = keys => t => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, ez = 'inOut'] = keys[i];
    const [t0, v0] = keys[i - 1];
    if (t < t1) {
      const k = E.ease[ez]((t - t0) / (t1 - t0));
      if (typeof v0 === 'number') return E.lerp(v0, v1, k);
      const o = {};
      for (const key in v1) o[key] = E.lerp(v0[key] ?? v1[key], v1[key], k);
      return o;
    }
  }
  return keys[keys.length - 1][1];
};

const charDelay = (acc, n, cps, ch) =>
  (1 / cps) * (0.55 + hash(acc * 13.7 + n) * 0.9) * (ch === ' ' ? 1.4 : ch === '\n' ? 3 : 1);

// typing script: [{at, type, cps?}, {at, back, cps?}, {at, set}] -> text at t
E.typer = (ops, defaultCps = 9) => t => {
  let text = '';
  for (const op of ops) {
    if (t < op.at) break;
    const cps = op.cps ?? defaultCps;
    if (op.set !== undefined) { text = op.set; continue; }
    if (op.type !== undefined) {
      let acc = op.at, n = 0;
      for (const ch of op.type) {
        acc += charDelay(acc, n, cps, ch);
        if (acc > t) break;
        n++;
      }
      text += op.type.slice(0, n);
    } else if (op.back !== undefined) {
      const n = Math.min(op.back, Math.floor((t - op.at) * cps));
      text = text.slice(0, Math.max(0, text.length - n));
    }
  }
  return text;
};
// moments when keys are pressed (for audio cues)
E.typerKeyTimes = (ops, defaultCps = 9) => {
  const out = [];
  for (const op of ops) {
    const cps = op.cps ?? defaultCps;
    if (op.type !== undefined) {
      let acc = op.at, n = 0;
      for (const ch of op.type) { acc += charDelay(acc, n, cps, ch); out.push(acc); n++; }
    } else if (op.back !== undefined) {
      for (let i = 0; i < op.back; i++) out.push(op.at + i / cps);
    }
  }
  return out;
};

// cursor path: [{t, x, y, ease?, arc?}] + wobble(t) amplitude in px
E.path = (pts, wobble = () => 0) => t => {
  let p = pts[0];
  if (t > pts[0].t) {
    p = pts[pts.length - 1];
    for (let i = 1; i < pts.length; i++) {
      if (t < pts[i].t) {
        const a = pts[i - 1], b = pts[i];
        const k = E.ease[b.ease || 'inOut']((t - a.t) / (b.t - a.t));
        const arc = Math.sin(k * Math.PI) * (b.arc ?? 0.08) * Math.hypot(b.x - a.x, b.y - a.y);
        const nx = -(b.y - a.y), ny = b.x - a.x, nl = Math.hypot(nx, ny) || 1;
        p = { x: E.lerp(a.x, b.x, k) + (nx / nl) * arc, y: E.lerp(a.y, b.y, k) + (ny / nl) * arc };
        break;
      }
    }
  }
  const w = wobble(t);
  return { x: p.x + E.noise(t * 9, 1) * w, y: p.y + E.noise(t * 9, 2) * w };
};

E.$ = (sel, root = document) => root.querySelector(sel);
E.el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'style' && typeof v === 'object') Object.assign(n.style, v);
    else if (k === 'class') n.className = v;
    else if (k === 'html') n.innerHTML = v;
    else n.setAttribute(k, v);
  }
  for (const kid of kids.flat()) n.append(kid instanceof Node ? kid : document.createTextNode(kid));
  return n;
};
E.show = (node, on) => { node.style.display = on ? '' : 'none'; };

E.seekVideo = (v, time) => new Promise(res => {
  const target = Math.max(0, Math.min(time, (v.duration || 1e9) - 0.05));
  if (Math.abs(v.currentTime - target) < 0.001 && v.readyState >= 2) return res();
  const done = () => { v.removeEventListener('seeked', done); res(); };
  v.addEventListener('seeked', done);
  v.currentTime = target;
});

const Scene = {
  define(spec) {
    Scene.spec = spec;
    window.__duration = spec.duration;
    window.__cues = spec.cues || [];
    window.__ready = (async () => {
      await document.fonts.ready;
      await spec.build?.();
      for (const v of document.querySelectorAll('video')) {
        v.muted = true;
        if (v.readyState < 1) await new Promise(r => v.addEventListener('loadedmetadata', r, { once: true }));
      }
    })();
    window.__render = async t => {
      await window.__ready;
      await spec.render(t);
    };
    const q = new URLSearchParams(location.search);
    if (q.has('t')) window.__ready.then(() => window.__render(parseFloat(q.get('t'))));
    if (q.has('play')) {
      const t0 = performance.now() - (parseFloat(q.get('play')) || 0) * 1000;
      const loop = async () => { await window.__render((performance.now() - t0) / 1000); requestAnimationFrame(loop); };
      window.__ready.then(loop);
    }
  },
};

window.E = E;
window.Scene = Scene;
