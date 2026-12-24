#!/usr/bin/env python3
"""Synthesize the film's one fart (audio/sfx/fart.wav), used on every infected PC.

Modelled on real recordings (fart.dev, analysed only, not used): a lip-buzz of
flaps at a wobbling 55-110 Hz with jitter, bright (spectral centroid ~2-3 kHz),
one or two sputter breaks and a "pt.. pt" tail, ~1.5 s total.

Usage: python3 tools/make_fart.py [seed]  -> audio/sfx/fart.wav
"""
import os
import sys
import wave

import numpy as np
from scipy.signal import lfilter

SR = 48000
rng = np.random.default_rng(int(sys.argv[1]) if len(sys.argv) > 1 else 7)
OUT = os.path.join(os.path.dirname(__file__), '..', 'audio', 'sfx', 'fart.wav')


def resonator(x, f, bw):
    r = np.exp(-np.pi * bw / SR)
    th = 2 * np.pi * f / SR
    # unity peak gain at f, so the weights below are real band levels
    return lfilter([(1 - r) * 2 * np.sin(th)], [1, -2 * r * np.cos(th), r * r], x)


def flap(amp, wet):
    """One lip slap: a click plus a short noise puff."""
    n = int(SR * 0.012)
    e = np.zeros(n)
    e[0] = 1.0
    e[1] = -0.6
    e += rng.normal(0, 0.03 + wet * 0.15, n) * np.exp(-np.arange(n) / (SR * 0.0012))
    return amp * e


# segments: (duration s, start f0, end f0, loudness)
SEGS = [(0.45, 66, 58, 1.0), (0.05, 0, 0, 0), (0.40, 56, 44, 0.75), (0.04, 0, 0, 0),
        (0.24, 48, 36, 0.5), (0.16, 0, 0, 0)]
TAIL = [(0.0, 0.5), (0.13, 0.35)]  # "pt.. pt": isolated flaps

total = sum(s[0] for s in SEGS) + 0.4
exc = np.zeros(int(SR * total))
t = 0.0
for dur, fa, fb, loud in SEGS:
    if fa:
        end = t + dur
        while t < end:
            k = (t - (end - dur)) / dur
            f0 = fa + (fb - fa) * k
            f0 *= 1 + 0.12 * np.sin(2 * np.pi * 5.5 * t) + rng.normal(0, 0.07)
            env = min(1, (t - (end - dur)) / 0.025) * min(1, (end - t) / 0.04)
            amp = loud * env * (0.75 + 0.5 * rng.random())
            i = int(t * SR)
            f = flap(amp, 0.15 if rng.random() < 0.8 else 0.6)
            exc[i:i + len(f)] += f[:len(exc) - i]
            t += 1 / max(f0, 30)
    else:
        t += dur
for dt, a in TAIL:
    t += dt
    i = int(t * SR)
    f = flap(a, 0.5)
    exc[i:i + len(f)] += f[:len(exc) - i]

body = (resonator(exc, 160, 220) * 1.0 + resonator(exc, 450, 380) * 0.9
        + resonator(exc, 1200, 600) * 0.8 + resonator(exc, 2600, 900) * 0.7
        + resonator(exc, 4300, 1500) * 0.35)
air = lfilter([1, -0.95], [1], rng.normal(0, 1, len(exc))) * 0.015
air *= np.convolve(np.abs(exc), np.ones(480) / 480, 'same') * 6
from scipy.signal import butter
b_, a_ = butter(2, 140 / (SR / 2), 'high')
y = lfilter(b_, a_, body + air * 0.08)
b_, a_ = butter(2, 5500 / (SR / 2))
y = lfilter(b_, a_, y)
y = np.tanh(y / np.abs(y).max() * 1.1)
room = rng.normal(0, 1, int(SR * 0.09)) * np.exp(-np.arange(int(SR * 0.09)) / (SR * 0.018))
y = y + 0.06 * np.convolve(y, room)[:len(y)]
y = y + rng.normal(0, 0.0015, len(y))
y = y[: int(SR * (t + 0.15))]
y *= np.minimum(1, np.arange(len(y))[::-1] / (SR * 0.05))
y = y / np.abs(y).max() * 0.89

with wave.open(OUT, 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((y * 32767).astype(np.int16).tobytes())

sp = np.abs(np.fft.rfft(y))
fq = np.fft.rfftfreq(len(y), 1 / SR)
print(f'{OUT} {len(y) / SR:.2f}s centroid {int((sp * fq).sum() / sp.sum())} Hz')
