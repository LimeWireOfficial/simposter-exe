#!/usr/bin/env python3
"""Voice lines for the film.

  tools/tts.py danny "Look at that hair, chat." audio/vo/a1_hair.mp3 [--style 0.4]
  tools/tts.py fred "Oh. No." audio/vo/a1_ohno.wav             # macOS say, the retro robot
  tools/tts.py ai_new "I'm not slow anymore." audio/vo/a3a_slow.wav   # modern synth

People speak with one fixed voice per character (cast/voices.json), so the same character
sounds the same in every scene. Providers: tools/providers.py.
"""
import argparse, json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import cost, providers  # noqa: E402


def main():
    p = argparse.ArgumentParser()
    p.add_argument('who'); p.add_argument('text'); p.add_argument('out')
    p.add_argument('--stability', type=float); p.add_argument('--style', type=float)
    p.add_argument('--model', default='eleven_multilingual_v2')
    o = p.parse_args()
    who, text, out = o.who, o.text, ROOT / o.out
    out.parent.mkdir(parents=True, exist_ok=True)
    v = json.loads((ROOT / 'cast/voices.json').read_text())[who]
    if v['engine'] == 'say':
        tmp = out.with_suffix('.aiff')
        subprocess.run(['say', '-v', v['voice'], '-r', str(v.get('rate', 150)), '-o', str(tmp), text], check=True)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(tmp), '-ar', '44100', str(out)], check=True)
        tmp.unlink()
    elif v['engine'] == 'openai':
        providers.tts_modern(text, v['voice'], out, instructions=v.get('instructions', ''))
        cost.add('voice', cost.scene_of(o.out), o.out, len(text), 'chars', len(text) * 0.000015, f'tts {who} modern')
    else:
        providers.tts(text, v['voice'], out,
                      stability=o.stability if o.stability is not None else v.get('stability', 0.4),
                      style=o.style if o.style is not None else v.get('style', 0.3), model=o.model)
        cost.add('voice', cost.scene_of(o.out), o.out, len(text), 'credits', len(text) * cost.EL_PER_CREDIT, f'tts {who} {o.model}')
    d = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(out)],
                       capture_output=True, text=True).stdout.strip()
    print(out.relative_to(ROOT), d)


if __name__ == '__main__':
    main()
