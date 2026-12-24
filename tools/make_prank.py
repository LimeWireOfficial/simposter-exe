#!/usr/bin/env python3
"""not_virus.mp4 — prank easter egg for SIMPOSTER.EXE.

Everything is drawn/synthesized here, except the closing dance clip: LimeWire's own
"rickroll" (dancing limes + original chiptune), shipped in the media pack as prank/rickroll.mp4
or passed with RICK=/path/to/clip.mp4.
Fonts: macOS system fonts only (Tahoma, Arial Black, Monaco).

Usage: python3 tools/make_prank.py   -> prank/not_virus.mp4 + prank/poster.jpg
"""
import json
import math
import os
import re
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.signal import butter, lfilter, resample_poly

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "prank")
BUILD = os.path.join(HERE, "_build")
OUT = os.path.join(HERE, "not_virus.mp4")
POSTER = os.path.join(HERE, "poster.jpg")
RICK = os.environ.get("RICK") or os.path.abspath(os.path.join(HERE, "rickroll.mp4"))

W, H, FPS, SR = 1280, 720, 30, 48000
# timeline (seconds)
T_FREEZE, T_SCREAM, T_RICK, T_END, T_TOTAL = 7.0, 8.5, 10.0, 19.0, 26.0
RICK_SRC = 2.6  # skip the player's "Loading video..." intro
SILENCE_FROM = 7.7  # 0.8 s of total silence before the screamer
SCREAM_LUFS = -7.0  # 1.5 s burst -> short-term (3 s) stays under -8 LUFS

FONTS = "/System/Library/Fonts/Supplemental/"
F_TAHOMA = FONTS + "Tahoma.ttf"
F_TAHOMA_B = FONTS + "Tahoma Bold.ttf"
F_BLACK = FONTS + "Arial Black.ttf"
F_MONO = "/System/Library/Fonts/Monaco.ttf"

LIME = (0x5B, 0xBF, 0x21)
TEAL = (0, 128, 128)
GREY = (192, 192, 192)
DARK = (128, 128, 128)
NAVY = (0, 0, 128)

PAL = {
    "k": (0, 0, 0), "w": (255, 255, 255), "g": (192, 192, 192), "d": (128, 128, 128),
    "b": (0, 0, 128), "l": (126, 211, 33), "L": (58, 138, 16), "n": (190, 150, 60),
}

ART = {
    # from scenes/lib/pixel.js (film's own pixel icons)
    "lime": """
.......LL.......
......LlL.......
....kkkLkkk.....
...klllllllk....
..klwwlllllLk...
.klwwllllllLLk..
.kllllllllllLk..
.klllllllllLLk..
.kllllllllLLLk..
.klllllllLLLLk..
..klllllLLLLk...
...kLLLLLLLk....
....kkkkkkk.....""",
    "exe": """
.kkkkkkkkkkkkkk.
.kbbbbbbbbbbwgk.
.kkkkkkkkkkkkkk.
.kwwwwwwwwwwwwk.
.kwggggggggggwk.
.kwggggggggggwk.
.kwggggggggggwk.
.kwggggggggggwk.
.kwggggggggggwk.
.kwwwwwwwwwwwwk.
.kkkkkkkkkkkkkk.""",
    "doc": """
.kkkkkkkkkk.....
.kwwwwwwwwkk....
.kwbbbbbwwkwk...
.kwwwwwwwwkkkk..
.kwbbbbbbbbbwk..
.kwwwwwwwwwwwk..
.kwbbbbbbbbbwk..
.kwwwwwwwwwwwk..
.kwbbbbbbbbbwk..
.kwwwwwwwwwwwk..
.kkkkkkkkkkkkk..""",
    "bot": """
...kkkkkk...
...kllllk...
.kkkkkkkkkk.
..kggggggk..
..kgkggkgk..
..kggggggk..
..kgkkkkgk..
..kggggggk..
...kkkkkk...
....kggk....
...kggggk...
...kk..kk...""",
    "arrow": """
k...........
kk..........
kwk.........
kwwk........
kwwwk.......
kwwwwk......
kwwwwwk.....
kwwwwwwk....
kwwwwwwwk...
kwwwwwwwwk..
kwwwwwkkkkk.
kwwkwwk.....
kwk.kwwk....
kk..kwwk....
k....kwwk...
.....kwwk...
......kk....""",
    "hourglass": """
kkkkkkkkkkk
kwwwwwwwwwk
.kwwwwwwwk.
.kwnnnnnwk.
..kwnnnwk..
...kwnwk...
....kwk....
...kwwwk...
..kwwnwwk..
.kwwnnnwwk.
.kwnnnnnwk.
kwwwwwwwwwk
kkkkkkkkkkk""",
}


def art_img(name, scale=1):
    rows = [r for r in ART[name].strip("\n").split("\n")]
    w = max(len(r) for r in rows)
    im = Image.new("RGBA", (w, len(rows)), (0, 0, 0, 0))
    for y, r in enumerate(rows):
        for x, ch in enumerate(r.ljust(w, ".")):
            if ch in PAL:
                im.putpixel((x, y), PAL[ch] + (255,))
    return im.resize((w * scale, len(rows) * scale), Image.NEAREST) if scale != 1 else im


def font(path, size):
    return ImageFont.truetype(path, size)


# ---------------------------------------------------------------- Win98 bits
# Drawn on a 640x360 canvas, then upscaled x2 (nearest).
def bevel(d, x0, y0, x1, y1, sunken=False):
    hi, lo, hi2, lo2 = (255, 255, 255), (0, 0, 0), (223, 223, 223), DARK
    if sunken:
        hi, lo, hi2, lo2 = DARK, (255, 255, 255), (0, 0, 0), (223, 223, 223)
    d.line([(x0, y1), (x0, y0), (x1, y0)], fill=hi2 if not sunken else hi)
    d.line([(x0, y1), (x1, y1), (x1, y0)], fill=lo)
    d.line([(x0 + 1, y1 - 1), (x0 + 1, y0 + 1), (x1 - 1, y0 + 1)], fill=hi if not sunken else hi2)
    d.line([(x0 + 1, y1 - 1), (x1 - 1, y1 - 1), (x1 - 1, y0 + 1)], fill=lo2)


def button(d, x, y, w, h, label, f, disabled=False, pressed=False):
    d.rectangle([x, y, x + w, y + h], fill=GREY)
    bevel(d, x, y, x + w, y + h, sunken=pressed)
    tw = d.textlength(label, font=f)
    tx, ty = x + (w - tw) / 2, y + (h - 11) / 2 - 1
    if disabled:
        d.text((tx + 1, ty + 1), label, font=f, fill=(255, 255, 255))
        d.text((tx, ty), label, font=f, fill=DARK)
    else:
        d.text((tx, ty), label, font=f, fill=(0, 0, 0))


class Desktop:
    def __init__(self):
        self.f = font(F_TAHOMA, 11)
        self.fb = font(F_TAHOMA_B, 11)
        self.icons = {k: art_img(k, 2) for k in ("lime", "exe", "doc", "bot")}
        self.lime1 = art_img("lime", 1)
        self.arrow = art_img("arrow", 1)
        self.hour = art_img("hourglass", 1)

    def frame(self, t):
        im = Image.new("RGB", (640, 360), TEAL)
        d = ImageDraw.Draw(im)
        f, fb = self.f, self.fb
        # desktop icons
        for i, (ic, lab) in enumerate([("lime", "LimeWire"), ("doc", "My Files"), ("exe", "not_virus.exe")]):
            x, y = 14, 10 + i * 58
            im.paste(self.icons[ic], (x + 12, y), self.icons[ic])
            tw = d.textlength(lab, font=f)
            d.text((x + 28 - tw / 2, y + 36), lab, font=f, fill=(255, 255, 255))
        # taskbar (no OS branding: plain "Lime" button)
        ty = 360 - 22
        d.rectangle([0, ty, 640, 360], fill=GREY)
        d.line([(0, ty + 1), (640, ty + 1)], fill=(255, 255, 255))
        button(d, 2, ty + 3, 52, 17, "", fb)
        im.paste(self.lime1, (6, ty + 4), self.lime1)
        d.text((24, ty + 6), "Lime", font=fb, fill=(0, 0, 0))
        button(d, 60, ty + 3, 160, 17, "", f, pressed=True)
        im.paste(art_img("lime", 1), (64, ty + 4), art_img("lime", 1))
        d.text((84, ty + 6), "not_virus.exe Setup", font=fb, fill=(0, 0, 0))
        d.rectangle([570, ty + 3, 637, ty + 20], fill=GREY)
        bevel(d, 570, ty + 3, 637, ty + 20, sunken=True)
        d.text((590, ty + 6), "9:41 PM", font=f, fill=(0, 0, 0))

        # dialog
        x0, y0, x1, y1 = 150, 78, 500, 262
        d.rectangle([x0, y0, x1, y1], fill=GREY)
        bevel(d, x0, y0, x1, y1)
        frozen = t >= T_FREEZE
        c0, c1 = ((128, 128, 128), (192, 192, 192)) if frozen else (NAVY, (16, 132, 208))
        tx0, tx1 = x0 + 3, x1 - 3
        for i in range(tx1 - tx0 + 1):
            a = i / (tx1 - tx0)
            col = tuple(int(c0[k] + (c1[k] - c0[k]) * a) for k in range(3))
            d.line([(tx0 + i, y0 + 3), (tx0 + i, y0 + 20)], fill=col)
        im.paste(self.lime1, (x0 + 5, y0 + 4), self.lime1)
        title = "not_virus.exe Setup" + (" (Not Responding)" if frozen else "")
        d.text((x0 + 24, y0 + 6), title, font=fb, fill=(212, 208, 200) if frozen else (255, 255, 255))
        for i, g in enumerate(["_", "x"]):
            bx = x1 - 21 - (1 - i) * 18 if i == 0 else x1 - 19
            if i == 0:
                bx = x1 - 39
            button(d, bx, y0 + 5, 15, 13, "", f)
            if g == "_":
                d.rectangle([bx + 4, y0 + 13, bx + 9, y0 + 14], fill=(0, 0, 0))
            else:
                d.line([(bx + 4, y0 + 8), (bx + 10, y0 + 14)], fill=(0, 0, 0), width=2)
                d.line([(bx + 4, y0 + 14), (bx + 10, y0 + 8)], fill=(0, 0, 0), width=2)
        # white header strip like classic setup wizards
        d.rectangle([x0 + 3, y0 + 23, x1 - 3, y0 + 66], fill=(255, 255, 255))
        d.line([(x0 + 3, y0 + 67), (x1 - 3, y0 + 67)], fill=DARK)
        d.line([(x0 + 3, y0 + 68), (x1 - 3, y0 + 68)], fill=(255, 255, 255))
        d.text((x0 + 14, y0 + 30), "Installing free lime...", font=fb, fill=(0, 0, 0))
        d.text((x0 + 24, y0 + 46), "please do not turn off your computer.", font=f, fill=(0, 0, 0))
        im.paste(self.icons["lime"], (x1 - 42, y0 + 29), self.icons["lime"])

        pct = progress(t)
        st = status(t)
        d.text((x0 + 16, y0 + 80), st, font=f, fill=(0, 0, 0))
        bx0, by0, bx1, by1 = x0 + 16, y0 + 98, x1 - 16, y0 + 116
        d.rectangle([bx0, by0, bx1, by1], fill=GREY)
        bevel(d, bx0, by0, bx1, by1, sunken=True)
        inner = bx1 - bx0 - 6
        fillw = int(inner * pct / 100)
        bxx = bx0 + 3
        while bxx + 8 <= bx0 + 3 + fillw:
            d.rectangle([bxx, by0 + 3, bxx + 7, by1 - 3], fill=NAVY)
            bxx += 10
        ptxt = "%d%% complete" % int(pct)
        d.text((bx1 - d.textlength(ptxt, font=f), y0 + 120), ptxt, font=f, fill=(0, 0, 0))
        d.line([(x0 + 10, y0 + 140), (x1 - 10, y0 + 140)], fill=DARK)
        d.line([(x0 + 10, y0 + 141), (x1 - 10, y0 + 141)], fill=(255, 255, 255))
        button(d, x1 - 236, y0 + 150, 70, 22, "< Back", f, disabled=True)
        button(d, x1 - 166, y0 + 150, 70, 22, "Next >", f, disabled=True)
        button(d, x1 - 84, y0 + 150, 72, 22, "Cancel", f)

        # cursor: drifts toward Cancel, then hourglass while frozen
        cx, cy = cursor_pos(t)
        cur = self.hour if t >= 6.4 else self.arrow
        im.paste(cur, (int(cx), int(cy)), cur)
        return im.resize((W, H), Image.NEAREST)


def ease(a):
    a = min(max(a, 0.0), 1.0)
    return 1 - (1 - a) ** 3


def progress(t):
    if t < 0.4:
        return 0
    # fast fill with little jumps, sticks at 67 forever
    a = ease((t - 0.4) / 2.6)
    v = 67 * a
    return min(67, math.floor(v / 3) * 3 + (1 if v >= 66.5 else 0))


def status(t):
    lines = [(0, "preparing free lime..."), (0.9, "copying lime.dll"), (1.9, "copying lime_extra_free.dat"),
             (3.2, "checking if you are a human..."), (5.2, "you are a human. good.")]
    s = lines[0][1]
    for ts, txt in lines:
        if t >= ts:
            s = txt
    return s


def cursor_pos(t):
    path = [(0.0, (560, 300)), (1.4, (520, 280)), (3.0, (440, 238)), (4.4, (452, 240)), (5.6, (452, 241))]
    if t >= path[-1][0]:
        return path[-1][1]
    for (ta, pa), (tb, pb) in zip(path, path[1:]):
        if ta <= t < tb:
            a = ease((t - ta) / (tb - ta))
            return (pa[0] + (pb[0] - pa[0]) * a, pa[1] + (pb[1] - pa[1]) * a)
    return path[0][1]


# ---------------------------------------------------------------- screamer
def face_grid():
    """Simposter's bot icon grown into a 40x30 creepy face. Cell codes:
    0 bg, 1 outline, 2 skin, 3 socket, 4 pupil, 5 mouth, 6 tooth, 7 antenna light."""
    g = np.zeros((30, 40), np.uint8)
    g[0:5, 16:24] = 1
    g[1:4, 17:23] = 7
    g[5, 6:34] = 1
    g[5:29, 4:36] = 1
    g[6:28, 5:35] = 2
    for cx in (12, 27):  # sockets
        g[9:15, cx - 3:cx + 4] = 3
    g[12, 11:13] = 4  # pupils: tiny and off-centre (looking at you)
    g[12, 27:29] = 4
    for x, y0, y1 in [(10, 15, 20), (14, 15, 18), (26, 15, 19), (29, 15, 21)]:  # leaking pixels
        g[y0:y1, x] = 3
    for x in range(6, 34):
        u = (x - 20) / 14.0
        top = int(round(22 - 6.5 * u * u))
        bot = int(round(top + 4 - 2.2 * u * u))
        for y in range(top, max(bot, top + 1) + 1):
            if 5 < y < 28:
                g[y, x] = 5
        if 5 < top < 28 and x % 2 == 0:
            g[top, x] = 6
        if 5 < bot < 28 and x % 2 == 1:
            g[bot, x] = 6
    # cracks
    for y, x in [(7, 30), (8, 31), (9, 31), (10, 32), (17, 7), (18, 8), (19, 8)]:
        g[y, x] = 3
    return g


FACE_COL = np.array([
    [3, 10, 3],        # bg
    [140, 255, 70],    # outline
    [18, 52, 10],      # skin (inverted grey -> dark green)
    [0, 0, 0],         # socket
    [235, 255, 210],   # pupil
    [0, 0, 0],         # mouth
    [198, 255, 60],    # tooth
    [91, 191, 33],     # antenna
], np.uint8)


class Screamer:
    def __init__(self, seed=7):
        self.rng = np.random.default_rng(seed)
        self.grid = face_grid()

    def frame(self, t, last_installer):
        rng = self.rng
        k = t - T_SCREAM  # 0..1.5
        dur = T_RICK - T_SCREAM
        # the grin keeps widening: warp grid rows (distorted grin)
        cell = int(24 + 6 * (k / dur))  # slow push-in
        g = self.grid.copy()
        if k > 0.25:
            sh = int(1 + 2 * (k / dur))
            g[17:28, 5:35] = np.roll(g[17:28, 5:35], sh * (1 if int(k * 9) % 2 else -1), axis=1)
        img = FACE_COL[g]
        big = np.repeat(np.repeat(img, cell, 0), cell, 1)
        canvas = np.empty((H, W, 3), np.uint8)
        canvas[:] = FACE_COL[0]
        fh, fw = big.shape[:2]
        oy, ox = (H - fh) // 2 + int(rng.integers(-6, 7)), (W - fw) // 2 + int(rng.integers(-8, 9))
        sy0, sx0 = max(0, -oy), max(0, -ox)
        dy0, dx0 = max(0, oy), max(0, ox)
        hh, ww = min(H - dy0, fh - sy0), min(W - dx0, fw - sx0)
        canvas[dy0:dy0 + hh, dx0:dx0 + ww] = big[sy0:sy0 + hh, sx0:sx0 + ww]
        out = canvas.astype(np.int16)

        # datamosh: the first ~0.35 s the installer blocks smear into the face
        if k < 0.35 and last_installer is not None:
            src = np.asarray(last_installer).astype(np.int16)
            keep = 1 - k / 0.35
            for _ in range(int(60 * keep) + 4):
                bw, bh = int(rng.integers(2, 10)) * 32, int(rng.integers(1, 5)) * 16
                x, y = int(rng.integers(0, W - bw)), int(rng.integers(0, H - bh))
                dx = int(rng.integers(-64, 65))
                xs = min(max(0, x + dx), W - bw)
                out[y:y + bh, x:x + bw] = src[y:y + bh, xs:xs + bw]
        # block displacement (datamosh-ish macroblocks)
        for _ in range(int(rng.integers(4, 12))):
            bw, bh = 32 * int(rng.integers(1, 6)), 16 * int(rng.integers(1, 4))
            x, y = int(rng.integers(0, W - bw)), int(rng.integers(0, H - bh))
            dx, dy = int(rng.integers(-48, 49)), int(rng.integers(-16, 17))
            xs, ys = min(max(0, x + dx), W - bw), min(max(0, y + dy), H - bh)
            out[y:y + bh, x:x + bw] = out[ys:ys + bh, xs:xs + bw].copy()
        # scanline tear: horizontal bands shifted
        for _ in range(int(rng.integers(2, 5))):
            y = int(rng.integers(0, H - 40))
            h = int(rng.integers(6, 40))
            out[y:y + h] = np.roll(out[y:y + h], int(rng.integers(-90, 91)), axis=1)
        # RGB split
        s = int(rng.integers(6, 16))
        res = out.copy()
        res[:, :, 0] = np.roll(out[:, :, 0], s, axis=1)
        res[:, :, 2] = np.roll(out[:, :, 2], -s, axis=1)
        # scanlines + grain
        res[::3] = (res[::3] * 0.55).astype(np.int16)
        res += rng.integers(-18, 19, size=(H, W, 1), dtype=np.int16)
        return Image.fromarray(np.clip(res, 0, 255).astype(np.uint8))


# ---------------------------------------------------------------- end card
class EndCard:
    L1 = "lesson 1. humans like free things."
    L2 = "this was not a virus. this time."
    L3 = "play the game where the bot hides among humans:"
    URL = "simposter.ai"

    def __init__(self):
        self.f1 = font(F_MONO, 32)
        self.f3 = font(F_MONO, 32)
        self.fu = font(F_MONO, 104)
        self.fs = font(F_MONO, 22)
        self.bot = art_img("bot", 9)
        self.base = Image.new("RGB", (W, H), (0, 0, 0))
        d = ImageDraw.Draw(self.base)
        for y in range(0, H, 4):
            d.line([(0, y), (W, y)], fill=(0, 14, 14))
        d.rectangle([24, 24, W - 25, H - 25], outline=TEAL, width=2)
        self.t1 = T_END + 0.3
        self.t2 = self.t1 + len(self.L1) / 28 + 0.5
        self.t3 = self.t2 + len(self.L2) / 28 + 0.5
        self.t4 = self.t3 + len(self.L3) / 45 + 0.3
        self.t5 = self.t4 + 0.6

    @staticmethod
    def typed(s, t, t0, cps):
        n = int(max(0, (t - t0) * cps))
        return s[:n], n < len(s) and t >= t0

    def frame(self, t):
        im = self.base.copy()
        d = ImageDraw.Draw(im)
        x = 110
        rows = [(self.L1, self.t1, 28, 150, self.f1, (200, 200, 200)),
                (self.L2, self.t2, 28, 205, self.f1, (200, 200, 200)),
                (self.L3, self.t3, 45, 320, self.f3, (255, 255, 255))]
        cur = None
        for s, t0, cps, y, f, col in rows:
            txt, typing = self.typed(s, t, t0, cps)
            d.text((x, y), txt, font=f, fill=col)
            if typing or (t >= t0 and txt == s):
                cur = (x + d.textlength(txt, font=f), y, f)
        if t >= self.t4:
            d.text((x, 380), self.URL, font=self.fu, fill=LIME)
            tw = d.textlength(self.URL, font=self.fu)
            im.paste(self.bot, (int(x + tw + 40), 392), self.bot)
            cur = None
        if t >= self.t5:
            s = "limewire.com"
            d.text(((W - d.textlength(s, font=self.fs)) / 2, 640), s, font=self.fs, fill=(150, 150, 150))
        if cur and int(t * 2.5) % 2 == 0:
            cx, cy, f = cur
            d.rectangle([cx + 4, cy + 4, cx + 22, cy + 34], fill=(200, 200, 200))
        if t >= self.t4 and int(t * 2.5) % 2 == 0:
            tw = d.textlength(self.URL, font=self.fu)
            d.rectangle([x + tw + 8, 392, x + tw + 26, 488], fill=LIME)
        return im

    def char_times(self):
        ts = []
        for s, t0, cps in [(self.L1, self.t1, 28), (self.L2, self.t2, 28), (self.L3, self.t3, 45)]:
            ts += [t0 + i / cps for i, ch in enumerate(s) if ch != " "]
        return ts


# ---------------------------------------------------------------- rickroll segment
class Rick:
    VW, VH, VY = 1120, 630, 86

    def __init__(self):
        dur = T_END - T_RICK
        self.p = subprocess.Popen(
            ["ffmpeg", "-v", "error", "-ss", str(RICK_SRC), "-t", str(dur + 0.2), "-i", RICK,
             "-vf", "fps=%d,scale=%d:%d:flags=lanczos" % (FPS, self.VW, self.VH),
             "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        self.last = None
        self.fb = font(F_BLACK, 62)
        self.bg = Image.new("RGB", (W, H), (0, 0, 0))
        d = ImageDraw.Draw(self.bg)
        for y in range(0, H, 4):
            d.line([(0, y), (W, y)], fill=(8, 22, 8))

    def frame(self, t):
        buf = self.p.stdout.read(self.VW * self.VH * 3)
        if len(buf) == self.VW * self.VH * 3:
            self.last = Image.frombytes("RGB", (self.VW, self.VH), buf)
        im = self.bg.copy()
        if self.last is not None:
            im.paste(self.last, ((W - self.VW) // 2, self.VY))
        d = ImageDraw.Draw(im)
        txt = "YOU GOT LIMED"
        k = t - T_RICK
        size = 62 if k > 0.25 else int(62 * (1.25 - k))
        f = self.fb if size == 62 else font(F_BLACK, size)
        tw = d.textlength(txt, font=f)
        y = 43 - size * 0.62
        d.text(((W - tw) / 2 + 4, y + 4), txt, font=f, fill=(20, 60, 10))
        d.text(((W - tw) / 2, y), txt, font=f, fill=LIME, stroke_width=3, stroke_fill=(0, 0, 0))
        return im


# ---------------------------------------------------------------- audio
def lufs(x):
    path = os.path.join(BUILD, "_m.wav")
    write_wav(path, x)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true",
                        "-f", "null", "-"], capture_output=True, text=True).stderr
    i = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])
    tp = float(re.findall(r"Peak:\s+(-?[\d.]+|-inf) dBFS", r)[-1])
    st = [float(v) for v in re.findall(r" S:\s*(-?[\d.]+)", r)]
    return i, tp, max(st) if st else None


def write_wav(path, x):
    import wave
    x = np.clip(x, -1, 1)
    pcm = (x * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def stereo(m):
    return np.stack([m, m], axis=1)


def lp(x, f, order=2):
    b, a = butter(order, f / (SR / 2))
    return lfilter(b, a, x)


def bp(x, f0, f1, order=2):
    b, a = butter(order, [f0 / (SR / 2), f1 / (SR / 2)], btype="band")
    return lfilter(b, a, x)


def sq(freq, t, duty=0.25):
    return np.where((freq * t) % 1.0 < duty, 1.0, -1.0)


def tri(freq, t):
    return 2 * np.abs(2 * ((freq * t) % 1.0) - 1) - 1


def audio_hdd(rng):
    n = int(SILENCE_FROM * SR)
    t = np.arange(n) / SR
    hum = 0.5 * np.sin(2 * np.pi * 60 * t) + 0.25 * np.sin(2 * np.pi * 120 * t) + 0.15 * np.sin(2 * np.pi * 7200 * t)
    hum += 0.3 * lp(rng.standard_normal(n), 400)
    x = 0.25 * hum
    # seek clicks: short bursts of bandpassed noise, in clusters
    tt = 0.15
    while tt < SILENCE_FROM - 0.1:
        i = int(tt * SR)
        L = int(SR * rng.uniform(0.004, 0.012))
        burst = bp(rng.standard_normal(L + 400), 1500, 5000)[:L] * np.exp(-np.linspace(0, 6, L))
        x[i:i + L] += 2.5 * burst
        tt += rng.choice([0.035, 0.05, 0.08, 0.2, 0.45])
    fade = np.minimum(1, np.minimum(t / 0.3, (SILENCE_FROM - t) / 0.02))
    return stereo(x * fade)


def audio_scream(rng):
    dur = T_RICK - T_SCREAM
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    # dissonant gliding saws with fast vibrato = synthetic shriek
    for f0, f1, ph in [(880, 1960, 0), (1245, 2770, 1.1), (1661, 3520, 2.3), (440, 990, 0.4)]:
        f = f0 * (f1 / f0) ** (t / dur) * (1 + 0.035 * np.sin(2 * np.pi * 13 * t + ph))
        phase = np.cumsum(f) / SR
        x += 2 * (phase % 1.0) - 1
    noise = rng.standard_normal(n)
    x = 0.5 * x + 0.9 * bp(noise, 300, 9000)
    # bitcrush + sample-and-hold
    hold = 6
    x = np.repeat(x[::hold], hold)[:n]
    x = np.round(x * 6) / 6
    x = np.tanh(2.5 * x)
    env = np.minimum(1, t / 0.004) * np.minimum(1, (dur - t) / 0.12)
    env *= 1 + 0.15 * np.sin(2 * np.pi * 5 * t)
    s = x * env
    sl = s + 0.2 * np.roll(s, 37)
    sr = s + 0.2 * np.roll(s, -53)
    return np.stack([sl, sr], axis=1)


def audio_rick():
    dur = T_END - T_RICK
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(RICK_SRC), "-t", str(dur), "-i", RICK,
                        "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, "<f4").reshape(-1, 2).astype(np.float64)
    n = int(dur * SR)
    out = np.zeros((n, 2))
    out[:min(n, len(x))] = x[:n]
    t = np.arange(n) / SR
    out *= np.minimum(1, (dur - t) / 0.35)[:, None]
    return out


def audio_end(rng, card):
    dur = T_TOTAL - T_END
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    # own melody: Am - F - C - G arpeggios, 25% squares + triangle bass
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    chords = [(57, [69, 72, 76, 81]), (53, [65, 69, 72, 77]), (48, [64, 67, 72, 76]), (55, [62, 67, 71, 74])]
    step = 0.16
    i = 0
    while i * step < dur:
        bass, arp = chords[(i // 8) % 4]
        a, b = int(i * step * SR), int(min(n, (i + 1) * step * SR))
        tt = np.arange(b - a) / SR
        e = np.exp(-tt * 9)
        x[a:b] += 0.22 * sq(hz(arp[i % 4]), tt) * e
        if i % 2 == 0:
            b2 = int(min(n, a + 2 * step * SR))
            tt2 = np.arange(b2 - a) / SR
            x[a:b2] += 0.35 * tri(hz(bass), tt2) * np.exp(-tt2 * 3)
        i += 1
    x = lp(x, 6000)
    fade = np.minimum(1, t / 0.5) * np.clip((dur - t) / 4.5, 0, 1) ** 1.5
    x *= fade
    # typing ticks
    for ct in card.char_times():
        a = int((ct - T_END) * SR)
        L = 300
        if 0 <= a < n - L:
            x[a:a + L] += 0.5 * bp(rng.standard_normal(L + 200), 2000, 6000)[:L] * np.exp(-np.linspace(0, 8, L))
    return stereo(x)


def gain_to(x, target):
    i, _, _ = lufs(x)
    return x * 10 ** ((target - i) / 20)


def build_audio(card):
    rng = np.random.default_rng(42)
    total = np.zeros((int(T_TOTAL * SR), 2))

    def put(seg, t0):
        a = int(t0 * SR)
        total[a:a + len(seg)] += seg[:len(total) - a]

    put(gain_to(audio_hdd(rng), -32), 0)
    sc = audio_scream(rng)
    sc = np.tanh(sc * 1.2) / np.tanh(1.2)
    sc = np.stack([lp(sc[:, 0], 11000, 4), lp(sc[:, 1], 11000, 4)], axis=1)  # tame AAC overshoot
    sc *= 10 ** (-3 / 20) / max(1e-9, np.max(np.abs(sc)))
    i, _, _ = lufs(sc)
    if i > SCREAM_LUFS:
        sc *= 10 ** ((SCREAM_LUFS - i) / 20)
    put(sc, T_SCREAM)
    put(gain_to(audio_rick(), -16), T_RICK)
    put(gain_to(audio_end(rng, card), -21), T_END)
    peak = np.max(np.abs(total))
    if peak > 10 ** (-3 / 20):
        total *= 10 ** (-3 / 20) / peak
    path = os.path.join(BUILD, "mix.wav")
    write_wav(path, total)
    return path


# ---------------------------------------------------------------- main
def main():
    os.makedirs(BUILD, exist_ok=True)
    desk, scream, card = Desktop(), Screamer(), EndCard()
    wav = build_audio(card)
    rick = Rick()
    enc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % (W, H),
         "-r", str(FPS), "-i", "-", "-i", wav,
         "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-maxrate", "3500k", "-bufsize", "7000k",
         "-pix_fmt", "yuv420p", "-profile:v", "high", "-g", "60",
         "-c:a", "aac", "-b:a", "160k", "-ar", str(SR),
         "-movflags", "+faststart", "-shortest", OUT], stdin=subprocess.PIPE)
    last_inst = None
    nframes = int(round(T_TOTAL * FPS))
    for fi in range(nframes):
        t = fi / FPS
        if t < T_SCREAM:
            im = desk.frame(t)
            last_inst = im
        elif t < T_RICK:
            im = scream.frame(t, last_inst)
        elif t < T_END:
            im = rick.frame(t)
        else:
            im = card.frame(t)
        if fi == 0:
            im.save(POSTER, quality=90)
        enc.stdin.write(im.tobytes())
    enc.stdin.close()
    enc.wait()
    rick.p.kill()
    if enc.returncode:
        sys.exit("encode failed")
    # report loudness of the final file
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", OUT, "-af", "ebur128=peak=true",
                        "-f", "null", "-"], capture_output=True, text=True).stderr
    st = [float(v) for v in re.findall(r" S:\s*(-?[\d.]+)", r)]
    print(json.dumps({
        "integrated_lufs": float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]),
        "true_peak_dbfs": float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1]),
        "max_short_term_lufs": max(st),
    }))
    for f in os.listdir(BUILD):
        os.remove(os.path.join(BUILD, f))
    os.rmdir(BUILD)


if __name__ == "__main__":
    main()
