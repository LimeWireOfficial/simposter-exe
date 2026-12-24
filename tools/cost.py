#!/usr/bin/env python3
"""Film cost ledger: every paid call appends one row to costs.csv.

  cost.py report                 # totals by category and by scene
  cost.py add <cat> <scene> <item> <units> <unit> <usd> [note]

Prices we paid (December 2026):
  Wan 3.0 720P  $0.06/s  + 19% tax = $0.0714/s
  Wan 3.0 Prime $0.098/s + 19%            = $0.1166/s
  Qwen-Image 3.0 $0.021/img (+$0.0021 per reference) + 19%; Pro $0.0515/img
  ElevenLabs subscription $329.65/mo incl. tax for 5.4M credits = $0.00006105/credit
     TTS = 1 credit/char, STS ~1000 credits/min (subscription counter lags and rate-limits, so not polled)
  Whisper $0.006/min
"""
import csv, datetime, os, sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LEDGER = ROOT / 'costs.csv'
FIELDS = ['time', 'category', 'scene', 'item', 'units', 'unit', 'usd', 'note']

WAN_PER_S = {'720P': 0.06 * 1.19, '1080P': 0.12 * 1.19, '480P': 0.03 * 1.19}
WAN_PRIME_PER_S = 0.098 * 1.19
QWEN = {'std': 0.021, 'pro': 0.0515}
QWEN_REF = 0.0021
EL_PER_CREDIT = 329.65 / 5_400_000
EL_STS_PER_MIN = 1000  # credits; ElevenLabs bills speech-to-speech by audio length
WHISPER_PER_MIN = 0.006


def add(category, scene, item, units, unit, usd, note=''):
    new = not LEDGER.exists()
    with LEDGER.open('a', newline='') as f:
        w = csv.writer(f)
        if new:
            w.writerow(FIELDS)
        w.writerow([datetime.datetime.now().isoformat(timespec='seconds'), category, scene, item,
                    round(float(units), 3), unit, round(float(usd), 4), note])


def scene_of(path):
    """Scene tag from an output path: gen/act1/x.mp4 -> act1, gen/v03.mp4 -> prologue, cast/x -> cards."""
    p = Path(path)
    parts = p.parts
    if 'cast' in parts or 'cards' in parts:
        return 'cards'
    if len(parts) >= 2 and parts[-2] not in ('gen', 'vo', 'audio'):
        return parts[-2]
    return os.environ.get('FILM_SCENE', 'misc')


def report():
    rows = list(csv.DictReader(LEDGER.open())) if LEDGER.exists() else []
    by_cat, by_scene, total = defaultdict(float), defaultdict(float), 0.0
    for r in rows:
        u = float(r['usd'])
        by_cat[r['category']] += u
        by_scene[r['scene']] += u
        total += u
    print(f'{len(rows)} rows, total ${total:.2f}')
    for title, d in (('by category', by_cat), ('by scene', by_scene)):
        print(f'\n{title}:')
        for k, v in sorted(d.items(), key=lambda x: -x[1]):
            print(f'  {k:<14} ${v:8.2f}')


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'add':
        add(*sys.argv[2:8], *(sys.argv[8:9] or ['']))
    else:
        report()
