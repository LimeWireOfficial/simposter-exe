#!/usr/bin/env python3
"""Synthesised sound effects (no third-party samples, no OS startup sounds).
   tools/sfx.py  -> audio/sfx/*.wav"""
import pathlib, wave
import numpy as np

SR = 44100
OUT = pathlib.Path(__file__).resolve().parents[1] / 'audio/sfx'
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)


def save(name, x, gain=0.9):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    peak = np.abs(x).max() or 1
    x = (x / peak * gain * 32767).astype(np.int16)
    with wave.open(str(OUT / f'{name}.wav'), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes())


def t(sec):
    return np.arange(int(sec * SR)) / SR


def env(n, a=0.002, d=0.05):
    tt = np.arange(n) / SR
    return np.minimum(1, tt / a) * np.exp(-tt / d)


def lp(x, k):  # one-pole low pass
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += k * (v - acc); y[i] = acc
    return y


def click():
    n = int(0.03 * SR)
    x = rng.normal(0, 1, n) * env(n, 0.0005, 0.004) + np.sin(2 * np.pi * 2400 * t(0.03)) * env(n, 0.0005, 0.003) * 0.6
    up = np.zeros(int(0.09 * SR)); up[int(0.06 * SR):int(0.06 * SR) + n] = x * 0.5
    up[:n] += x
    return up


def hdd(sec=1.5, density=40, seed=0):
    r = np.random.default_rng(seed)
    x = np.zeros(int(sec * SR))
    k = int(0.012 * SR)
    for _ in range(int(sec * density)):
        p = r.integers(0, len(x) - k)
        tick = r.normal(0, 1, k) * env(k, 0.0003, 0.002) * r.uniform(0.3, 1)
        x[p:p + k] += tick
    whir = np.sin(2 * np.pi * 120 * t(sec)) * 0.03
    return x + whir


def fan(sec=30):
    tt = t(sec)
    noise = lp(rng.normal(0, 1, len(tt)), 0.08)
    hum = 0.5 * np.sin(2 * np.pi * 60 * tt) + 0.25 * np.sin(2 * np.pi * 120 * tt) + 0.08 * np.sin(2 * np.pi * 241 * tt)
    wob = 1 + 0.05 * np.sin(2 * np.pi * 0.3 * tt)
    return (noise * 0.7 + hum * 0.25) * wob


def spinup(sec=4):
    tt = t(sec)
    f = 30 + 210 * (1 - np.exp(-tt / 1.2))
    ph = 2 * np.cumsum(np.pi * f / SR)
    whine = np.sin(ph * 6) * 0.15 * np.minimum(1, tt / 0.5)
    hum = np.sin(ph) * 0.4
    noise = lp(rng.normal(0, 1, len(tt)), 0.05) * np.minimum(1, tt / 1.5)
    return (whine + hum + noise) * np.minimum(1, (sec - tt) / 0.3)


def crt_on():
    tt = t(2.5)
    thunk = np.sin(2 * np.pi * 55 * tt) * np.exp(-tt / 0.15) * 1.0
    crackle = rng.normal(0, 1, len(tt)) * np.exp(-tt / 0.08) * 0.6
    whine = np.sin(2 * np.pi * 15734 * tt) * 0.05 * np.minimum(1, tt / 0.3)
    return thunk + crackle + whine


def jingle():
    notes = [(0.0, 523.25), (0.28, 659.25), (0.56, 783.99), (0.84, 987.77)]
    x = np.zeros(int(3.2 * SR))
    for st, f in notes:
        tt = t(2.2)
        tone = sum(np.sin(2 * np.pi * f * h * tt) / h ** 1.6 for h in (1, 2, 3, 4)) + 0.4 * np.sin(2 * np.pi * f * 1.003 * tt)
        tone *= np.minimum(1, tt / 0.02) * np.exp(-tt / 0.7)
        i = int(st * SR); x[i:i + len(tt)] += tone
    pad = np.zeros_like(x)
    tt = t(len(x) / SR)
    for f in (261.63, 392.0, 493.88):
        pad += np.sin(2 * np.pi * f * tt) * np.minimum(1, tt / 0.6) * np.exp(-np.maximum(0, tt - 1.2) / 0.8) * 0.25
    out = x + pad
    echo = np.zeros_like(out); d = int(0.22 * SR); echo[d:] = out[:-d] * 0.35
    return out + echo


def ding():
    tt = t(1.2)
    return (np.sin(2 * np.pi * 880 * tt) + 0.5 * np.sin(2 * np.pi * 1320 * tt)) * np.exp(-tt / 0.25)


def blip_end():
    tt = t(0.4)
    f = 900 - 500 * tt / 0.4
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.15)


def glitch(sec=0.6):
    tt = t(sec)
    sq = np.sign(np.sin(2 * np.pi * 1500 * tt * (1 + 3 * rng.random(len(tt)).round(1))))
    gate = (np.sin(2 * np.pi * 37 * tt) > 0).astype(float)
    return (sq * 0.4 + rng.normal(0, 1, len(tt)) * 0.6) * gate * np.exp(-tt / 0.3)


def degauss():  # monitor mode switch
    tt = t(0.8)
    return (np.sin(2 * np.pi * 60 * tt) * 0.8 + rng.normal(0, 1, len(tt)) * 0.15) * np.exp(-tt / 0.25)


def drone(sec=12):  # low uneasy pad
    tt = t(sec)
    x = sum(np.sin(2 * np.pi * f * tt + p) for f, p in ((55, 0), (55.4, 1), (82.4, 2), (110.6, 3)))
    return x * np.minimum(1, tt / 3) * np.minimum(1, (sec - tt) / 2)


def heartbeat_tick():
    tt = t(0.15)
    return np.sin(2 * np.pi * 1800 * tt) * np.exp(-tt / 0.01)


def digital_poot():  # the "digital poot" for later acts
    tt = t(0.9)
    f = 180 * np.exp(-tt * 1.5) + 40
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-tt / 0.4)
    return x * (1 + 0.5 * np.sin(2 * np.pi * 23 * tt))


def whoosh(sec=0.35):  # phone whip-pan
    tt = t(sec)
    x = rng.standard_normal(len(tt))
    x = lp(x, 0.08) - lp(lp(x, 0.08), 0.01)
    return x * np.sin(np.pi * tt / sec) ** 2


def cloth(sec=1.1):  # bedsheet pulled off
    tt = t(sec)
    x = lp(rng.standard_normal(len(tt)), 0.35)
    am = lp(np.abs(rng.standard_normal(len(tt))), 0.0008)
    return x * am * np.minimum(1, tt / 0.15) * np.exp(-np.maximum(0, tt - 0.5) / 0.25)


def steps(n=4, gap=0.5):  # sneakers on concrete
    out = np.zeros(int((n * gap + 0.3) * SR))
    for i in range(n):
        k = int((0.03 + i * gap + rng.uniform(-0.03, 0.03)) * SR)
        m = int(0.12 * SR)
        out[k:k + m] += lp(rng.standard_normal(m), 0.25) * env(m, 0.004, 0.03) * rng.uniform(0.7, 1)
    return out


for name, fn in [('click', click), ('crt_on', crt_on), ('jingle', jingle), ('ding', ding), ('blip_end', blip_end),
                 ('glitch', glitch), ('degauss', degauss), ('tick', heartbeat_tick), ('poot', digital_poot)]:
    save(name, fn())
save('hdd', hdd(1.5, 45, 1), 0.7)
save('hdd_long', hdd(6, 30, 2), 0.7)
save('hdd_soft', hdd(1.0, 12, 3), 0.5)
save('fan', fan(30), 0.5)
save('spinup', spinup(), 0.8)
save('drone', drone(), 0.6)
# added later, kept last so the earlier sounds keep their random draws
save('whoosh', whoosh(), 0.8)
save('cloth', cloth(), 0.8)
save('steps', steps(), 0.8)
print('\n'.join(sorted(p.name for p in OUT.glob('*.wav'))))


def pop():  # chat message arrives
    tt = t(0.14)
    f = 520 + 900 * np.exp(-tt / 0.02)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.002, 0.05)


def buzz():  # captcha / form rejected
    tt = t(0.32)
    x = np.sign(np.sin(2 * np.pi * 140 * tt)) * 0.6 + np.sin(2 * np.pi * 70 * tt) * 0.4
    return x * np.minimum(1, tt / 0.005) * np.minimum(1, (0.32 - tt) / 0.04)


def bonk():  # generic page-error chime (two falling tones, not an OS sound)
    tt = t(0.5)
    a = np.sin(2 * np.pi * 660 * tt) * np.exp(-tt / 0.08)
    b = np.sin(2 * np.pi * 440 * np.maximum(0, tt - 0.11)) * np.exp(-np.maximum(0, tt - 0.11) / 0.15) * (tt > 0.11)
    return a + b


def riser(sec=2.0):  # time-lapse whirr
    tt = t(sec)
    f = 200 + 1400 * (tt / sec) ** 2
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + lp(rng.standard_normal(len(tt)), 0.2) * 0.7) * np.sin(np.pi * tt / sec)


save('pop', pop(), 0.7)
save('buzz', buzz(), 0.7)
save('bonk', bonk(), 0.7)
save('riser', riser(), 0.7)


# ---- Act 2b ----
def beat(sec=32, bpm=104):  # "DJ_PENTIUM - CODE ALL NIGHT": tracker-style loop through small PC speakers
    r = np.random.default_rng(21)
    n = int(sec * SR); x = np.zeros(n); beat_s = 60 / bpm; step = beat_s / 4
    def put(at, sig):
        i = int(at * SR); j = min(n, i + len(sig)); x[i:j] += sig[:j - i]
    kick = np.sin(2 * np.pi * np.cumsum(50 + 110 * np.exp(-t(0.25) / 0.03)) / SR) * np.exp(-t(0.25) / 0.09)
    snare = r.normal(0, 1, int(0.18 * SR)) * env(int(0.18 * SR), 0.001, 0.05) * 0.55 + np.sin(2 * np.pi * 190 * t(0.18)) * np.exp(-t(0.18) / 0.04) * 0.4
    hat = np.diff(r.normal(0, 1, int(0.05 * SR) + 1)) * env(int(0.05 * SR), 0.0005, 0.012) * 0.25
    sq = lambda f, d, dec: np.sign(np.sin(2 * np.pi * f * t(d))) * np.exp(-t(d) / dec)
    bassline = [45, 45, 52, 48]  # A, A, E, C (midi-ish roots in Hz below)
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    lead = [69, 72, 76, 72, 69, 72, 74, 76, 69, 72, 76, 79, 77, 76, 74, 72]
    s = 0
    while s * step < sec:
        at = s * step; b16 = s % 16; bar = (s // 16) % 4
        if b16 in (0, 6, 8, 11): put(at, kick * 0.9)
        if b16 in (4, 12): put(at, snare)
        if b16 % 2 == 0: put(at, hat * (1.0 if b16 % 4 == 2 else 0.6))
        if b16 % 4 == 0: put(at, sq(hz(bassline[bar]), step * 3.5, 0.18) * 0.18)
        if s >= 32: put(at, sq(hz(lead[b16] + (0 if bar < 2 else -2)), step * 0.9, 0.06) * 0.07)
        s += 1
    # small speakers: no real lows, a bit of crunch
    x = x - lp(x, 0.012)
    x = np.tanh(x * 1.6)
    return x * np.minimum(1, t(sec) / 0.05)


def fan_hot(sec=24):  # the same fan, now screaming: rising whine over louder air
    tt = t(sec)
    k = np.minimum(1, tt / (sec * 0.6))
    raw = rng.normal(0, 1, len(tt))
    noise = lp(raw, 0.08) * (1 - k) + lp(raw, 0.2) * k
    f = 900 + 1500 * k + 40 * np.sin(2 * np.pi * 0.7 * tt)
    whine = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.05 + 0.12 * k)
    hum = 0.5 * np.sin(2 * np.pi * 60 * tt) + 0.25 * np.sin(2 * np.pi * 120 * tt)
    return (noise * (0.6 + 0.5 * k) + hum * 0.2 + whine) * (1 + 0.08 * np.sin(2 * np.pi * 3.1 * tt))


save('beat', beat(), 0.8)
save('fan_hot', fan_hot(), 0.8)


# ---- Act 3a ----
def pixelate(sec=1.3):  # tiles crumble into pixels: bit-crushed falling sweep with sparkle
    r = np.random.default_rng(31)
    tt = t(sec)
    f = 1800 * np.exp(-tt * 2.2) + 90
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.35
    sp = (r.random(len(tt)) > 0.9985).astype(float)
    sp = np.convolve(sp, np.exp(-t(0.02) / 0.003), 'same') * 0.6
    x = x + sp * np.sin(2 * np.pi * 3200 * tt)
    hold = 1 + (tt * 40).astype(int) % 6  # sample-and-hold: fewer bits as it falls
    x = np.repeat(x[::6], 6)[:len(tt)] if len(x) >= 6 else x
    x = np.round(x * (8 - hold)) / (8 - hold)
    return x * np.minimum(1, tt / 0.01) * np.minimum(1, (sec - tt) / 0.3)


def msg():  # modern messenger message: two soft rounded tones
    a = np.sin(2 * np.pi * 740 * t(0.18)) * env(int(0.18 * SR), 0.003, 0.06)
    b = np.sin(2 * np.pi * 988 * t(0.25)) * env(int(0.25 * SR), 0.003, 0.08)
    out = np.zeros(int(0.35 * SR)); out[:len(a)] += a; k = int(0.08 * SR); out[k:k + len(b)] += b
    return out


def join():  # someone joined the call: rising three-note chime
    out = np.zeros(int(0.6 * SR))
    for i, f in enumerate((523, 659, 784)):
        s = np.sin(2 * np.pi * f * t(0.3)) * env(int(0.3 * SR), 0.004, 0.09)
        k = int(i * 0.09 * SR); out[k:k + len(s)] += s
    return out


save('pixelate', pixelate(), 0.7)
save('msg', msg(), 0.6)
save('join', join(), 0.6)
