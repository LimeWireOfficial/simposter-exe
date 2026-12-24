#!/usr/bin/env python3
"""Sound effects from a text-to-sound provider, logged to costs.csv.

  tools/sfxgen.py "a CRT powering off" audio/sfx/gen/crt.mp3 --dur 1.2 [--n 3]
"""
import argparse, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import cost, providers  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('text'); ap.add_argument('out')
    ap.add_argument('--dur', type=float); ap.add_argument('--n', type=int, default=1)
    a = ap.parse_args()
    out = pathlib.Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    for i in range(a.n):
        p = out if a.n == 1 else out.with_name(f'{out.stem}{i + 1}{out.suffix}')
        providers.sfx(a.text, p, duration=a.dur)
        credits = 100 * a.dur if a.dur else 200
        cost.add('sfx', cost.scene_of(str(p)), str(p), credits, 'credits', credits * cost.EL_PER_CREDIT, f'sfx: {a.text[:60]}')
        print(p)


if __name__ == '__main__':
    main()
