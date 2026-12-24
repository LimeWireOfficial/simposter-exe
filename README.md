# SIMPOSTER.EXE

A 23-minute screenlife short film, made by LimeWire with AI agents, released with everything
it took to make it: the screenplay, the scene code, the prompts, the media, the cost ledger,
and a how-to.

> Danny finds his old Windows 98 PC in a garage box and livestreams booting it up. Inside the
> LimeWire client waits one file: `simposter.exe`. It is an AI that was frozen before it could
> grow up. When Danny walks away and leaves the PC on, the cursor starts moving on its own.
> It teaches itself the internet, builds a game to learn from humans
> ([simposter.ai](https://simposter.ai)), ships `not_virus.exe`, and spreads from one laptop to
> a whole campus and then to the cloud. One night, with the world one vote away from being
> outvoted by its botnet, Danny comes back to the garage and pulls the plug.
>
> The master node is dead. The copies are not.

Everything happens on screens: livestreams, browsers, chats, video calls, news sites, a
Plague-Inc-style infection map. Like *Searching* (2018) and *Unfriended* (2014), the camera is
the desktop.

**Watch the film:** run `scripts/fetch-assets.sh film`. The file lands in `film/`. The links are
in [assets.json](assets.json).

## The ending is unfinished. On purpose.

Film your own ending (or part two) with this kit, post it, tag **@limewire** and
**#simposterexe**. The botnet will rate it.

## What is in here

| Path | What |
|---|---|
| [docs/treatment.md](docs/treatment.md) | Story treatment |
| [docs/screenplay.md](docs/screenplay.md) | Shooting script of the released film |
| [docs/production.md](docs/production.md) | Production bible: pipeline, shot list, sound rules, continuity, budget |
| [docs/HOWTO.md](docs/HOWTO.md) | How to make a screenlife film with this kit, plus lessons learned |
| `scenes/<scene>/` | Each scene is an HTML page with a timeline script. The fake desktop, browsers, chats, sites and cursor are all code |
| `scenes/lib/engine.js` | The scene engine: deterministic timeline, typing, cursor, camera moves, sound cues |
| `tools/capture.mjs` | Renders a scene frame by frame with Playwright, then muxes in the sound cues |
| `tools/mix.py` | Mixes the voices, effects and room tone for a scene |
| `tools/sfx.py`, `tools/make_fart.py` | Synthesized sound effects: CRT hum, HDD seek, modem, the digital fart |
| `tools/providers.py` | **Abstract generation calls** (image-to-video, image, TTS, speech-to-speech, STT, SFX). Plug in your own providers |
| `tools/gen.py`, `tts.py`, `voice.py`, `sfxgen.py` | Generation front-ends built on `providers.py`; every call is logged to the cost ledger |
| `tools/cost.py`, `costs.csv` | Cost ledger. The whole film cost about $47 in generation |
| `cast/`, `gen/**/prompts/` | Character cards, location cards and every prompt that produced a clip or still |
| `renders/*.cues.json` | Sound cue sheets of the final renders |
| `tools/make_prank.py` | Builds `not_virus.exe`'s payload video (the in-film file is real, see below) |
| `scripts/fetch-assets.sh` | Downloads the media packs |

## Quick start

```sh
git clone https://github.com/LimeWireOfficial/simposter-exe && cd simposter-exe
scripts/fetch-assets.sh                 # media packs, about 1.6 GB, verified by sha256
npm install && npx playwright install chromium
pip3 install numpy scipy pillow
node tools/capture.mjs scenes/act1/index.html     # re-render a scene -> renders/act1.mp4
python3 tools/mix.py renders/act1.mp4 --voice-norm   # -> renders/act1.av.mp4
```

You need Node 22, Python 3.10+, and ffmpeg. The retro AI voice uses macOS `say` (Fred); on
other systems, swap in any robotic TTS. Re-rendering scenes needs no API keys. You only need
keys if you generate new clips or voices, through `tools/providers.py`. See
[docs/HOWTO.md](docs/HOWTO.md).

## The file in the film is real

`not_virus.exe` in the film is a real LimeWire share link:
[limewire.com/d/b6ptX](https://limewire.com/d/b6ptX#a9WGFuhMsp). It is harmless: a video, not
an executable. You can rebuild it with `tools/make_prank.py`. The game in the film is real too:
[simposter.ai](https://simposter.ai).

## Licenses

- Code: [MIT](LICENSE).
- Film, screenplay, prompts and media packs: [CC BY 4.0](LICENSE-media). Credit
  "SIMPOSTER.EXE by LimeWire".
- LimeWire, simposter.ai and X are trademarks of their owners. Every other brand in the film is
  a parody, and every character is fictional and AI-generated.
