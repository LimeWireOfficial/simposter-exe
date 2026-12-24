#!/usr/bin/env python3
"""Download the media packs listed in assets.json and unpack them into the repo.

  scripts/fetch-assets.sh                 # everything (about 1.6 GB)
  scripts/fetch-assets.sh film            # only the finished film
  scripts/fetch-assets.sh gen audio       # selected packs

Files are hosted on LimeWire as permanent public links. Each download is checked against the
sha256 in assets.json; packs already downloaded and verified are skipped.
"""
import hashlib, json, sys, tarfile, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / '.assets'


def sha256(p):
    h = hashlib.sha256()
    with p.open('rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def download(url, dest, size):
    tmp = dest.with_suffix(dest.suffix + '.part')
    req = urllib.request.Request(url + ('&' if '?' in url else '?') + 'dl=1', headers={'User-Agent': 'simposter-exe-fetch/1.0'})
    with urllib.request.urlopen(req, timeout=60) as r, tmp.open('wb') as f:
        got = 0
        while chunk := r.read(1 << 20):
            f.write(chunk)
            got += len(chunk)
            print(f'\r  {got / 1e6:8.1f} / {size / 1e6:.1f} MB', end='', flush=True)
    print()
    tmp.replace(dest)


def main():
    assets = json.loads((ROOT / 'assets.json').read_text())['assets']
    want = set(sys.argv[1:])
    unknown = want - {a['name'] for a in assets}
    if unknown:
        sys.exit(f'unknown pack(s): {", ".join(sorted(unknown))}; available: {", ".join(a["name"] for a in assets)}')
    CACHE.mkdir(exist_ok=True)
    for a in assets:
        if want and a['name'] not in want:
            continue
        dest = CACHE / a['file']
        print(f"{a['name']}: {a['file']} ({a['size'] / 1e6:.0f} MB)")
        if not (dest.exists() and dest.stat().st_size == a['size'] and sha256(dest) == a['sha256']):
            download(a['url'], dest, a['size'])
            if sha256(dest) != a['sha256']:
                dest.unlink()
                sys.exit(f"  sha256 mismatch for {a['file']}; try again")
        if a.get('extract'):
            with tarfile.open(dest) as t:
                if hasattr(tarfile, 'data_filter'):
                    t.extractall(ROOT, filter='data')
                else:
                    for m in t.getmembers():
                        if m.name.startswith(('/', '..')) or '/../' in m.name or not (m.isfile() or m.isdir()):
                            sys.exit(f'refusing unsafe path in archive: {m.name}')
                    t.extractall(ROOT)
            print(f'  unpacked into {ROOT.name}/')
        else:
            target = ROOT / a['dest']
            target.parent.mkdir(parents=True, exist_ok=True)
            if not target.exists() or target.stat().st_size != a['size']:
                target.write_bytes(dest.read_bytes())
            print(f"  -> {a['dest']}")
    print('done')


if __name__ == '__main__':
    main()
