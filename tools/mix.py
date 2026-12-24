#!/usr/bin/env python3
"""Mix a scene's audio cues and mux them onto its rendered video.
   tools/mix.py renders/act1.mp4            (reads renders/act1.cues.json)
Cue: {"at": sec, "src": "audio/sfx/click.wav", "gain": dB, "dur": sec, "fade": sec, "loop": bool, "offset": sec, "rate": 1.0,
      "vo": bool, "filter": "ffmpeg -af chain", "mute": [[from, to], ...] (source seconds)}
Speech cues ("vo": true) duck everything else by DUCK_DB while they sound; the master goes to -16 LUFS.
   --voice-norm: one linear gain that puts the speech passages at -16 LUFS (plus a limiter) instead of the dynamic
   loudnorm, which lifts long speechless stretches until clicks are as loud as voices.
   --gain=DB: one fixed linear gain instead (for scenes without speech; --voice-norm falls back to +9 dB there).
"""
import json, pathlib, re, subprocess, sys
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
SR = 44100
_cache = {}


DUCK_DB = -10


def load(src, rate=1.0, filt=None):
    k = (src, rate, filt)
    if k not in _cache:
        chain = ([f'asetrate={int(SR * rate)},aresample={SR}'] if rate != 1.0 else []) + ([filt] if filt else [])
        af = ['-af', ','.join(chain)] if chain else []
        raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(ROOT / src), *af, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                             capture_output=True, check=True).stdout
        _cache[k] = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
    return _cache[k]


def main():
    video = pathlib.Path(sys.argv[1]).resolve()
    meta = json.loads(video.with_suffix('.cues.json').read_text())
    start, end = meta['from'], meta['to']
    n = int((end - start) * SR)
    fx, vo = np.zeros((n, 2)), np.zeros((n, 2))
    for c in meta['cues']:
        bus = vo if c.get('vo') else fx
        x = load(c['src'], c.get('rate', 1.0), c.get('filter')).copy()
        for a, b in c.get('mute', []):
            i, j = int(a * SR), int(b * SR)
            r = min(int(0.03 * SR), max(1, (j - i) // 4))
            x[i:j] *= np.concatenate([np.linspace(1, 0, r), np.zeros(max(0, j - i - 2 * r)), np.linspace(0, 1, r)])[:len(x[i:j]), None]
        x = x[int(c.get('offset', 0) * SR):]
        if c.get('loop') and c.get('dur'):
            reps = int(np.ceil(c['dur'] * SR / len(x)))
            x = np.tile(x, (reps, 1))
        if c.get('dur'):
            x = x[:int(c['dur'] * SR)]
        x = x * 10 ** (c.get('gain', 0) / 20)
        f = int(c.get('fade', 0.0) * SR)
        if f and len(x) > f:
            x[-f:] *= np.linspace(1, 0, f)[:, None]
        fi = int(c.get('fadein', 0.0) * SR)
        if fi and len(x) > fi:
            x[:fi] *= np.linspace(0, 1, fi)[:, None]
        pos = int((c['at'] - start) * SR)
        if pos < 0:
            x, pos = x[-pos:], 0
        m = min(len(x), n - pos)
        if m > 0:
            bus[pos:pos + m] += x[:m]
    # sidechain: envelope of the speech bus, fast attack, slow release
    lvl = np.abs(vo).max(axis=1)
    hop = int(0.01 * SR)
    blocks = lvl[:len(lvl) // hop * hop].reshape(-1, hop).max(axis=1)
    on = (blocks > 10 ** (-40 / 20)).astype(float)
    env, g = np.zeros_like(on), 0.0
    for i, v in enumerate(on):
        g = g + (v - g) * (0.5 if v > g else 0.04)
        env[i] = g
    env = np.repeat(env, hop)
    env = np.concatenate([env, np.full(n - len(env), env[-1] if len(env) else 0)])[:n]
    bus = fx * (10 ** (DUCK_DB * env / 20))[:, None] + vo
    peak = np.abs(bus).max()
    if peak > 0.95:
        bus = np.tanh(bus / peak * 1.2) * 0.95 / np.tanh(1.2)
    wav = video.with_suffix('.mix.wav')
    pcm = (np.clip(bus, -1, 1) * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', str(wav)], input=pcm, check=True)
    out = video.with_name(video.stem + '.av.mp4')
    af = 'loudnorm=I=-16:TP=-1.5:LRA=11'
    gain = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--gain=')), None)
    if '--voice-norm' in sys.argv and gain is None and not (env > 0.5).any():
        gain = '9'  # no speech at all: the gain the speech-led acts ended up with (act2b/act3b: +8.6..+8.8 dB)
        print('no speech in the scene: --voice-norm falls back to a fixed gain')
    if gain is not None:
        af = f'volume={float(gain):.2f}dB,alimiter=limit=0.84:level=false'
        print(f'fixed gain {float(gain):+.1f} dB')
    elif '--voice-norm' in sys.argv:
        speech = (np.clip(bus[env > 0.5], -1, 1) * 32767).astype('<i2').tobytes()
        r = subprocess.run(['ffmpeg', '-hide_banner', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'],
                           input=speech, capture_output=True)
        i_speech = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr.decode())[-1])
        af = f'volume={-16 - i_speech:.2f}dB,alimiter=limit=0.84:level=false'
        print(f'speech {i_speech:.1f} LUFS -> gain {-16 - i_speech:+.1f} dB')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(video), '-i', str(wav), '-c:v', 'copy',
                    '-af', af, '-ar', str(SR), '-c:a', 'aac', '-b:a', '192k',
                    '-shortest', str(out)], check=True)
    print(out.relative_to(ROOT), f'peak {peak:.2f}')


main()
