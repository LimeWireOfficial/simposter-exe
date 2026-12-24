#!/usr/bin/env python3
"""Post-credits plate: still k16 -> swaying glowing Santa, camera pull-back to the bench,
'still not paying' burned into the dark CRT glass (perspective-correct, clipped to the glass).
Usage: python3 scenes/postcredits/plate.py [--still T ...] -> gen/postcredits/plate.mp4"""
import sys, subprocess, math
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as nd

import os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FPS, DUR, W, H = 30, 15.0, 1920, 1080
U = 2  # work on a 2x plate so the camera can sit close without mush

src = cv2.imread(f'{ROOT}/gen/postcredits/k16.png')[:, :, ::-1].astype(np.float32)
sh, sw = src.shape[:2]                                   # 928 x 1664
big = cv2.resize(src, (sw * U, sh * U), interpolation=cv2.INTER_LANCZOS4)
BH, BW = big.shape[:2]

# --- Santa weight (where the sway warp and the glow pulse act) ---
R = src[..., 0]
m = R > 150
m[:, 520:] = False
lab, n = nd.label(m)
sizes = nd.sum(m, lab, range(1, n + 1))
m = np.isin(lab, 1 + np.flatnonzero(sizes > 400))
m = nd.binary_closing(m, iterations=6)
m = nd.binary_fill_holes(m)
m = nd.binary_dilation(m, iterations=14)
wS = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 9)
wS = cv2.resize(wS, (BW, BH))
glow = cv2.GaussianBlur((src[..., 0] > 70).astype(np.float32) * (np.arange(sw)[None, :] < 760), (0, 0), 40)
glow = cv2.resize(glow, (BW, BH))[..., None]
FEET, TOP = 800 * U, 135 * U                            # anchor line and hat tip
yy, xx = np.mgrid[0:BH, 0:BW].astype(np.float32)
lever = np.clip((FEET - yy) / (FEET - TOP), 0, 1.15)

# --- CRT glass (full-res k16 coords, measured on a 3x crop) ---
GLASS = np.float32([[895, 280], [1075, 270], [1079.3, 403.3], [901.7, 418.3]]) * U
TW, TH = 720, 540
tex = Image.new('L', (TW, TH), 0)
d = ImageDraw.Draw(tex)
font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Courier New Bold.ttf', 104)
lines = ['still not', 'paying']
y = 150
for ln in lines:
    d.text((70, y), ln, font=font, fill=255)
    y += 122
core = np.asarray(tex.filter(ImageFilter.GaussianBlur(1.6)), np.float32) / 255
halo = np.asarray(tex.filter(ImageFilter.GaussianBlur(9)), np.float32) / 255
scan = (0.82 + 0.18 * (np.arange(TH) % 6 < 3))[:, None]
burn = np.clip(core * 0.75 + halo * 0.55, 0, 1) * scan
# barrel bulge of a curved tube: sample texture with a slight pincushion inverse
gy, gx = np.mgrid[0:TH, 0:TW].astype(np.float32)
nx, ny = gx / TW * 2 - 1, gy / TH * 2 - 1
k = 0.06 * (nx * nx + ny * ny)
burn = cv2.remap(burn, ((nx * (1 - k) + 1) / 2 * TW).astype(np.float32),
                 ((ny * (1 - k) + 1) / 2 * TH).astype(np.float32), cv2.INTER_LINEAR)
# glass mask with rounded corners, inset so nothing touches the bezel
gm = Image.new('L', (TW, TH), 0)
ImageDraw.Draw(gm).rounded_rectangle((14, 14, TW - 14, TH - 14), radius=46, fill=255)
gmask = np.asarray(gm.filter(ImageFilter.GaussianBlur(6)), np.float32) / 255
Hm = cv2.getPerspectiveTransform(np.float32([[0, 0], [TW, 0], [TW, TH], [0, TH]]), GLASS)
burnB = cv2.warpPerspective(burn * gmask, Hm, (BW, BH), flags=cv2.INTER_CUBIC)[..., None]
glassB = cv2.warpPerspective(gmask, Hm, (BW, BH), flags=cv2.INTER_LINEAR)[..., None]
PHOS = np.float32([150, 205, 175])  # pale green-white phosphor

def ss(a, b, t):
    x = min(max((t - a) / (b - a), 0), 1)
    return x * x * (3 - 2 * x)

# camera: (cx, cy, width) in k16 coords
KEYS = [(0.0, (420, 405, 1000)), (6.5, (832, 464, 1664)), (8.0, (840, 462, 1640)), (13.2, (990, 352, 860)), (15.0, (992, 350, 830))]

def camera(t):
    for (t0, a), (t1, b) in zip(KEYS, KEYS[1:]):
        if t <= t1:
            e = ss(t0, t1, t) if t1 - t0 > 2 else (t - t0) / (t1 - t0)
            cx, cy = a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e
            w = math.exp(math.log(a[2]) + (math.log(b[2]) - math.log(a[2])) * e)
            return cx, cy, w
    return KEYS[-1][1]

rng = np.random.default_rng(7)
vig = None

def frame(t):
    global vig
    sway = 6.0 * math.sin(2 * math.pi * t / 3.3) + 2.2 * math.sin(2 * math.pi * t / 1.45 + 1.1)
    bob = 2.0 * math.sin(2 * math.pi * t / 2.2 + 0.4)
    dx = wS * lever * sway * U
    dy = wS * lever * bob * U * 0.5
    img = cv2.remap(big, xx - dx, yy + dy, cv2.INTER_LINEAR)
    pulse = 1 + 0.05 * math.sin(2 * math.pi * t / 2.6) + 0.02 * math.sin(2 * math.pi * t / 0.37)
    img = img * (1 + (pulse - 1) * glow)
    a = 0.25 * ss(8.6, 12.2, t) * (1 + 0.04 * math.sin(2 * math.pi * t / 0.9))
    img = img * (1 - 0.4 * glassB) + burnB * a * PHOS
    cx, cy, w = camera(t)
    h = w * H / W
    cx = min(max(cx, w / 2), sw - w / 2)
    cy = min(max(cy, h / 2), sh - h / 2)
    x0, y0 = (cx - w / 2) * U, (cy - h / 2) * U
    M = np.float32([[W / (w * U), 0, -x0 * W / (w * U)], [0, H / (h * U), -y0 * H / (h * U)]])
    out = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    if vig is None:
        vy, vx = np.mgrid[0:H, 0:W].astype(np.float32)
        vig = (1 - 0.35 * (((vx - W / 2) / (W / 2)) ** 2 + ((vy - H / 2) / (H / 2)) ** 2) / 2)[..., None]
    out = out * vig + rng.normal(0, 3.2, (H, W, 1)).astype(np.float32)
    fade = ss(0.0, 1.4, t) * (1 - ss(14.3, 15.0, t))
    return np.clip(out * fade, 0, 255).astype(np.uint8)

if __name__ == '__main__':
    if '--still' in sys.argv:
        for s in sys.argv[sys.argv.index('--still') + 1:]:
            cv2.imwrite(f'{ROOT}/preview/clx/pc-{s}.jpg', frame(float(s))[:, :, ::-1], [cv2.IMWRITE_JPEG_QUALITY, 92])
        sys.exit()
    out = f'{ROOT}/gen/postcredits/plate.mp4'
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                          '-i', '-', '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)):
        p.stdin.write(frame(i / FPS).tobytes())
    p.stdin.close(); p.wait()
    print(out)
