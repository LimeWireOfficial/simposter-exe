#!/usr/bin/env python3
"""Glue chained Wan clips into one continuous take (the prologue stream has no cuts).
   Each chained clip starts on the previous clip's last frame, so that duplicate frame is
   dropped and the seam gets a 2-frame dissolve against colour pops. A ("whip", n) item
   is a synthetic motion-blurred tilt between the neighbouring frames (phone swung onto a shelf).
   Prints each clip's offset: master time = clip time + offset."""
import sys, cv2, numpy as np

FPS = 30
PLAN = [  # (clip, first frame, end frame exclusive)
    ('gen/prologue3/c1.mp4', 0, 300),
    ('gen/prologue3/c2.mp4', 1, 300),
    ('gen/prologue3/c2b.mp4', 1, 90),
    ('whip', 9),
    ('gen/prologue3/c2b.mp4', 186, 257),
    ('gen/prologue3/d1.mp4', 1, 241),      # reads Kev, "I was LimeWire"
    ('gen/prologue3/e1.mp4', 1, 238),      # leans right, presses the tower's power button (first = d1[240], last = d2[120])
    ('gen/prologue3/d2.mp4', 121, 297),    # first = d1[290], last = c2b[256]: keeps his face
    ('gen/prologue3/d3.mp4', 1, 134),      # "Monitor. Duh." — grabs the phone off the shelf
    ('whip', 8),
    ('gen/prologue3/c5.mp4', 152, 298),    # only the monitor and his hand from here
]
OUT = sys.argv[1] if len(sys.argv) > 1 else 'gen/prologue3/oner.mp4'


def frames(path, a, b):
    cap = cv2.VideoCapture(path); out = []
    for i in range(b):
        ok, f = cap.read()
        if not ok: break
        if i >= a: out.append(f)
    return out


def vblur(img, k):
    k = int(k) | 1
    if k < 3: return img
    ker = np.zeros((k, 1), np.float32); ker[:] = 1 / k
    return cv2.filter2D(img, -1, ker)


def whip(fa, fb, n):
    H = fa.shape[0]; res = []
    for i in range(1, n + 1):
        u = i / (n + 1); e = u * u * (3 - 2 * u)
        off = int(e * H)
        c = np.zeros_like(fa)
        c[off:] = fa[:H - off]
        if off: c[:off] = fb[H - off:]
        res.append(vblur(c, 30 + 220 * np.sin(np.pi * u)))
    return res


def morph(fa, fb, n):
    """Optical-flow in-between: the body turns instead of dissolving."""
    ga, gb = (cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in (fa, fb))
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    fab, fba = dis.calc(ga, gb, None), dis.calc(gb, ga, None)
    h, w = ga.shape
    gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    res = []
    for i in range(1, n + 1):
        u = i / (n + 1); e = u * u * (3 - 2 * u)
        wa = cv2.remap(fa, gx - e * fba[..., 0], gy - e * fba[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        wb = cv2.remap(fb, gx - (1 - e) * fab[..., 0], gy - (1 - e) * fab[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        res.append(cv2.addWeighted(wa, 1 - e, wb, e, 0))
    return res


segs = []
for item in PLAN:
    if item[0] in ('whip', 'morph'):
        segs.append((item[0], item[1], None)); continue
    segs.append((item[0], item[1], frames(*item)))
# last-frame-conditioned clips snap in their final 2 frames, so they are cut before that;
# phone auto-exposure: the clip before a morph eases its per-channel gain to the next clip
for i, s in enumerate(segs):
    if s[0] == 'morph':
        fr, nxt = segs[i - 1][2], segs[i + 1][2]
        g = nxt[0].reshape(-1, 3).mean(0) / fr[-1].reshape(-1, 3).mean(0)
        N = min(36, len(fr))
        for j in range(N):
            u = (j + 1) / N; e = u * u * (3 - 2 * u)
            k = len(fr) - N + j
            fr[k] = np.clip(fr[k].astype(np.float32) * (1 + (g - 1) * e), 0, 255).astype(np.uint8)
for i, s in enumerate(segs):
    if s[0] in ('whip', 'morph'):
        fn = whip if s[0] == 'whip' else morph
        segs[i] = ('fx', 0, fn(segs[i - 1][2][-1], segs[i + 1][2][0], s[1]))

h, w = segs[0][2][0].shape[:2]
vw = cv2.VideoWriter(OUT + '.tmp.mp4', cv2.VideoWriter_fourcc(*'mp4v'), FPS, (w, h))
n = 0; prev = None; prev_fx = False
for path, a, fr in segs:
    if path != 'fx':
        print(f'{path} offset {n / FPS - a / FPS:+.4f}  [{n / FPS:.3f} – {(n + len(fr)) / FPS:.3f}]')
    for j, f in enumerate(fr):
        if prev is not None and j < 2 and path != 'fx' and prev_fx is False and a > 0:
            f = cv2.addWeighted(prev, (2 - j) / 3, f, 1 - (2 - j) / 3, 0)
        vw.write(f); n += 1
    prev = fr[-1]; prev_fx = path == 'fx'
vw.release()
import subprocess
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', OUT + '.tmp.mp4', '-c:v', 'libx264', '-crf', '14',
                '-pix_fmt', 'yuv420p', OUT], check=True)
import os; os.remove(OUT + '.tmp.mp4')
cv2.imwrite(OUT.replace('.mp4', '_last.png'), segs[-1][2][-1])
print(f'{OUT} {n / FPS:.3f}s')
