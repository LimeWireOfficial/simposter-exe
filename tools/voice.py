#!/usr/bin/env python3
"""Voice conversion and transcription, both logged to costs.csv.

  tools/voice.py sts danny gen/prologue3/c1.mp4 audio/vo/c1_danny.mp3 [--keep-bg]
      Re-voice a generated clip's speech as the character's fixed voice. Timing and lip-sync
      stay; background is dropped unless --keep-bg (we lay ambience ourselves).
  tools/voice.py stt gen/prologue3/c1.mp4      # segments with timecodes, to verify the line
"""
import argparse, json, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import cost, providers  # noqa: E402


def duration(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)],
                                capture_output=True, text=True).stdout)


def to_wav(src, rate):
    tmp = Path(tempfile.NamedTemporaryFile(suffix='.wav', delete=False).name)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(src), '-vn', '-ac', '1', '-ar', str(rate), str(tmp)], check=True)
    return tmp


def sts(who, src, out, keep_bg):
    voice = json.loads((ROOT / 'cast/voices.json').read_text())[who]['voice']
    wav = to_wav(src, 44100)
    (ROOT / out).parent.mkdir(parents=True, exist_ok=True)
    providers.sts(wav, voice, ROOT / out, keep_background=keep_bg)
    d = duration(wav)
    used = round(d / 60 * cost.EL_STS_PER_MIN)
    cost.add('voice', cost.scene_of(out), out, used, 'credits', used * cost.EL_PER_CREDIT, f'sts {who} {d:.1f}s')
    print(out, f'{duration(ROOT / out):.2f}s')


def stt(src):
    wav = to_wav(src, 16000)
    segs = providers.stt(wav)
    d = duration(wav)
    cost.add('stt', cost.scene_of(src), src, d / 60, 'min', d / 60 * cost.WHISPER_PER_MIN, 'stt')
    for s in segs:
        print(f"{s['start']:6.2f}-{s['end']:6.2f} {s['text'].strip()}")


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    sp = ap.add_subparsers(dest='cmd', required=True)
    a = sp.add_parser('sts'); a.add_argument('who'); a.add_argument('src'); a.add_argument('out'); a.add_argument('--keep-bg', action='store_true')
    b = sp.add_parser('stt'); b.add_argument('src')
    o = ap.parse_args()
    if o.cmd == 'sts':
        sts(o.who, o.src, o.out, o.keep_bg)
    else:
        stt(o.src)
