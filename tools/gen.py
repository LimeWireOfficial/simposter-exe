#!/usr/bin/env python3
"""Stills and clips through tools/providers.py, logged to costs.csv.

  gen.py image --prompt-file cast/danny.prompt.txt --out cast/danny.png [--ref img ...]
  gen.py video --prompt-file p.txt --duration 8 --out gen/act1/x.mp4 [--first img] [--last img] [--ref img ...]
"""
import argparse, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import cost, providers  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    i = sub.add_parser("image")
    i.add_argument("--prompt"); i.add_argument("--prompt-file")
    i.add_argument("--size", default="1328*1328"); i.add_argument("--n", type=int, default=1)
    i.add_argument("--ref", action="append", default=[]); i.add_argument("--out", required=True)
    v = sub.add_parser("video")
    v.add_argument("--prompt"); v.add_argument("--prompt-file")
    v.add_argument("--ratio", default="16:9"); v.add_argument("--resolution", default="720P")
    v.add_argument("--duration", type=int, default=8); v.add_argument("--no-audio", action="store_true")
    v.add_argument("--first"); v.add_argument("--last"); v.add_argument("--ref", action="append", default=[])
    v.add_argument("--out", required=True)
    a = ap.parse_args()
    prompt = Path(a.prompt_file).read_text().strip() if a.prompt_file else a.prompt
    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    scene = cost.scene_of(a.out)
    if a.cmd == "image":
        paths = providers.image(prompt, out, refs=[Path(r) for r in a.ref], size=a.size, n=a.n)
        usd = (len(paths) * cost.QWEN["std"] + len(a.ref) * cost.QWEN_REF) * 1.19
        cost.add("image", scene, a.out, len(paths), "img", usd, f"image refs={len(a.ref)}")
        print("\n".join(map(str, paths)))
    else:
        providers.video_i2v(prompt, out, first=Path(a.first) if a.first else None,
                            last=Path(a.last) if a.last else None, refs=[Path(r) for r in a.ref],
                            ratio=a.ratio, resolution=a.resolution, duration=a.duration, audio=not a.no_audio)
        cost.add("video", scene, a.out, a.duration, "s", a.duration * cost.WAN_PER_S[a.resolution],
                 f"i2v {a.resolution} refs={len(a.ref)}")
        print(out)


if __name__ == "__main__":
    main()
