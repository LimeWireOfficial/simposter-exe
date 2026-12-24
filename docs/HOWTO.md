# How to make a screenlife film with this kit

This repo is everything that made SIMPOSTER.EXE (23:08): the scenes as HTML code, the tools that
render, voice and mix them, the prompts for every generated clip and the ledger of every paid call.
This guide walks a stranger from `git clone` to a finished film, then lists what we learned the hard
way.

## 1. Requirements

- **Node.js 22** and npm (`npm install` in the repo root, then `npx playwright install chromium`).
- **Python 3.10+** with `numpy`, `scipy` and `Pillow` (`pip install numpy scipy pillow`).
- **ffmpeg** with `ffprobe`, built with libx264 and the `loudnorm`/`ebur128`/`alimiter` filters
  (any normal build has them).
- **Playwright Chromium** (installed above).
- **The Fred voice.** The AI speaks with the classic macOS `say` voices (Fred, Ralph, Reed). On
  macOS they are built in. Elsewhere, use any robotic TTS (for example eSpeak) and point
  `tools/tts.py` at it. Keep the arc: tinny robot at first, a smooth modern voice later, back to the
  robot in fear.
- **Only if you generate new material:** accounts with an image-to-video model, an image model, a
  voice service and a speech-to-text model (see section 6).

## 2. Get the media

Code is in git; media is not. The clips, voices, effects, cast cards and the finished film are packs
hosted on LimeWire and listed with their sha256 in `assets.json`:

```sh
scripts/fetch-assets.sh              # everything (about 1 GB)
scripts/fetch-assets.sh film         # only the finished film
scripts/fetch-assets.sh gen audio    # selected packs
```

Each pack is checked against its hash and unpacked in place. Packs already present are skipped.

## 3. Repo layout

| Path | What |
|---|---|
| `scenes/<scene>/` | One scene = `index.html` (the screen, CSS, all windows) + `<scene>.js` (the director's script and render) |
| `scenes/lib/engine.js` | The scene engine shared by all scenes |
| `cast/` | Character prompts (`<name>.prompt.txt`), cards, location sheets, `voices.json` (one fixed voice per character) |
| `gen/<scene>/` | Generated clips and stills; `gen/<scene>/prompts/` keeps the exact prompts |
| `renders/` | Rendered scenes (`<scene>.mp4`), mixed scenes (`<scene>.av.mp4`), the film |
| `tools/` | Render, cue, mix, voice, generation and cost tools |
| `costs.csv` | The ledger: every paid call |
| `docs/` | Treatment, shooting script, production bible, this guide |

Scene order: `prologue, act1, act2a, act2b, act3a, act3a2, act3b, climax, epilogue, postcredits`.

## 4. How a scene works

A scene is a web page whose every frame is a **pure function of time**. Nothing animates on its
own: no CSS transitions, no timers, no `requestAnimationFrame`. The renderer sets `t` and takes a
screenshot, so frame 4,000 always looks the same, and you can jump straight to it.

`engine.js` gives each scene:

- `Scene.define({ duration, build, render, cues })`, which publishes `window.__duration`,
  `window.__cues`, `window.__ready` and `window.__render(t)` for the renderer.
- Preview in a browser: open `scenes/act3b/index.html?t=42.5` for a still at 42.5 s, or `?play`
  to watch in real time (silent).
- Helpers in `E`: `clamp`, `lerp`, `ease`, `prog(t, a, b)` (0..1 between two times), `between`,
  deterministic `rand`/`noise`, keyframe `track`s, a `typer` for text that is typed, erased and
  replaced, and a cursor `path` with natural arcs and wobble.

On top of that, each scene file opens with a small **director's script** (the verbs are defined at
the top of each scene file, so a scene can add its own, like `page()` or `newTab()`): a running clock `S.now`
and verbs that push events onto timelines. You write the scene as a sequence of actions, and the
times fall out of it:

```js
page('goggle');                       // show a browser page
click('#search|0.5|0.5');             // move the cursor there and click (click sound is automatic)
type('q', 'where was i born', 9);     // type into field "q" at ~9 characters/s (key ticks automatic)
enter();
busy(1.2);                            // hourglass cursor for 1.2 s
mark('results');                      // remember this moment as T.results
cam('#res1|0.5|0.3', 1.6, 0.8);       // camera pushes to 1.6x on the first result over 0.8 s
sfx('audio/sfx/glitch.wav', -24);     // effect at this moment, -24 dB
wait(2.5);
newTab();                             // open a new browser tab
```

- Targets are `'#id|fx|fy'`: an element and a point inside it (fractions of its box). `build()`
  measures every target once on the 800x600 virtual desktop; the 1920x1080 frame is that desktop
  scaled up, so the camera can push in without losing sharpness.
- `render(t)` reads the timelines and sets the DOM for time `t`: which window is in front, what each
  field shows, where the cursor and the camera are.
- `cues` is the sound list: `{ at, src, gain, dur, fade, fadein, loop, rate, filter, vo }`. Clicks,
  key ticks and the room bed are generated from the script; voices are added with
  `vo(src, at, filter)`. The speaker filter for anything heard through a PC speaker is
  `highpass=f=160,lowpass=f=7000`.
- Look at `scenes/act3b/act3b.js`: script at the top, `build()` in the middle, `render(t)` and
  `cues` at the end.

Engine trap: `build()` measures a target by un-hiding its hidden ancestors, not hidden siblings
above it. If a target sits under a block that only appears later, the aim is off. Reproduce the
visibility of time `t` before measuring.

## 5. Render, cue, mix, assemble

```sh
# frames -> renders/act3b.mp4 (plus a contact sheet of stills if asked)
node tools/capture.mjs scenes/act3b/index.html --stills 12,42.5,90

# only the sound changed? rebuild the cue track, do not re-render frames
node tools/cues.mjs scenes/act3b/index.html

# mix: voices to ~-16 LUFS with one linear gain, effects follow -> renders/act3b.av.mp4
python3 tools/mix.py renders/act3b.mp4 --voice-norm
python3 tools/mix.py renders/x.mp4 --gain=9    # fixed gain for a scene with no speech
```

Rendering runs at about 0.6 frames per second per process: one minute of scene is about two
minutes of rendering. Run several scenes in parallel.

Assemble the film with the concat **filter** (the acts differ in sample rate) and a limiter, never
loudnorm:

```sh
S="prologue act1 act2a act2b act3a act3a2 act3b climax epilogue postcredits"
IN=""; F=""; i=0
for s in $S; do IN="$IN -i renders/$s.av.mp4"; F="$F[$i:v][$i:a]"; i=$((i+1)); done
A=""; i=0
for s in $S; do A="$A[$i:a]aresample=48000[a$i];"; i=$((i+1)); done
CAT=""; i=0
for s in $S; do CAT="$CAT[$i:v][a$i]"; i=$((i+1)); done
ffmpeg $IN -filter_complex "${A}${CAT}concat=n=$i:v=1:a=1[v][a];[a]alimiter=limit=0.89[ao]" \
  -map "[v]" -map "[ao]" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k renders/film.mp4
```

## 6. Generating new clips, stills and voices

All paid model calls go through **`tools/providers.py`**, a set of plain functions with no vendor
code. Every function raises `NotConfigured` until you fill it in with your own provider and your
own API key (read it from an environment variable of your choice):

| Function | What the film used | Contract |
|---|---|---|
| `video_i2v(prompt, out, first, last, refs, ratio, resolution, duration, audio)` | Wan 3.0 image-to-video, 720p | Write an mp4 to `out`. `first`/`last` pin the first and last frames; `audio=True` asks for speech in the clip (for lip-sync) |
| `image(prompt, out, refs, size, n, negative)` | Qwen-Image | Write a png; `refs` are reference images (character cards) |
| `tts(text, voice_id, out, ...)` | ElevenLabs | Text-to-speech in a fixed voice |
| `tts_modern(text, voice, out, instructions)` | a modern neural TTS | The AI's late, almost-human voice |
| `sts(src_wav, voice_id, out, keep_background)` | ElevenLabs speech-to-speech | Re-voice a line into a fixed voice, keeping timing |
| `stt(src_wav)` | Whisper | Return `[{start, end, text}]` |
| `sfx(prompt, out, duration)` | text-to-sound | Optional: most effects are synthesized in `tools/sfx.py` |

Then use the wrappers, which also log the cost:

```sh
python3 tools/gen.py image --prompt-file cast/danny.prompt.txt --out cast/danny.png
python3 tools/gen.py video --prompt-file gen/act1/prompts/p1.txt --duration 8 \
  --first gen/act1/p1_first.png --out gen/act1/p1.mp4
python3 tools/voice.py sts danny gen/act1/p1.wav audio/vo/p1_danny.wav   # re-voice the clip's speech
python3 tools/voice.py stt audio/vo/p1_danny.wav                        # check the words
python3 tools/tts.py fred "HELLO DANNY. [[slnc 400]] I AM SMART NOW." audio/vo/fred.wav
```

`cast/voices.json` maps each character to one fixed voice. Swap in your own voices there.

## 7. The cost ledger

Every paid call is one row in `costs.csv` (`time, category, scene, item, units, unit, usd, note`).
`gen.py` writes rows on its own; for anything else:

```sh
python3 tools/cost.py add video act1 p1_retake 8 s 0.57 "lip-sync retake"
python3 tools/cost.py report         # totals by category and by scene
```

The whole film cost **$47.15**, 92% of it video. See `docs/production.md` for the breakdown.

## 8. Lessons learned: direction tips

Each of these cost us at least one redo.

**Casting and consistency**
- **Make character cards before any clip.** One image per person, front and profile, with a short
  text description (`cast/<name>.prompt.txt`). Every first frame is made from the card, and every
  clip prompt repeats "same face, same hair, same clothes". Without cards, a character's face changes
  between clips.
- **Make location sheets too.** The garage has a fixed list (pegboard, garage door on the left,
  beige PC with no logo, Christmas lights). Repeat it in every prompt, word for word.
- **All people are generated.** Name nobody real, and do not let a face drift toward a celebrity.

**Clips**
- **Write prompts as a timed beat sheet:** "0-2 s: he leans in. 2-5 s: he says exactly: '...'
  5-8 s: he freezes." End every prompt with a fixed block: `SOUND: ... No music, no subtitles.
  CAMERA: static, no zoom, no cuts. Avoid: lips out of sync, face changing, extra people, readable
  text, logos.`
- **Never trust the video model with text.** It spells badly, invents logos and sometimes adds
  "Thanks for watching!". Every screen, sign, caption and burn-in in the film is overlaid by code.
  Ask the model for blank or unreadable screens.
- **One continuous take = a chain.** Generate clip 1, take its last frame as the first frame of clip
  2, and also give a target last frame. Trim the final 2 frames of every pinned clip: they snap
  to the target. When the pose is far from the target, generate a short bridge clip instead of a
  morph. Hide the joins with whip pans (`tools/oner.py` assembles a plan of
  `(clip, start, end)`, `('whip', n)` and `('morph', n)` steps).
- **Locked-off cameras need shouting.** "Security camera BOLTED to the wall, pixel-identical framing,
  no pan, no tilt, no zoom, no cuts." Also say the actor "never looks at the camera": we threw
  away three takes where the hero turned and talked to the lens.
- **Props vanish.** The Santa in the post-credits shot disappeared in three takes in a row. Name
  every prop that must stay ("stays exactly where it is for all 8 seconds"). If it still goes, drop
  the video model: build the shot as a slow move over one still plate with a little sway
  (`scenes/postcredits/plate.py`).
- **Check what the actor actually grabs.** One Climax take was beautiful and had him pull the wrong
  object. Watch every take to the end before you build on it.

**Voices and lip-sync**
- **Lip-sync without a lip-sync model:** let the video model generate the clip *with the line
  spoken*, then re-voice that speech speech-to-speech into the character's fixed voice. Timing and
  mouth shapes stay, the voice becomes consistent, and the background noise goes away.
- **Whisper every line.** Speech-to-speech sometimes changes words ("vanished" came back as
  "banished"); the video model sometimes drops a line. Compare the transcript with the script and
  redo the take.
- **Generate first, then cut.** Take the real line timings from Whisper and fit the screen timeline
  to them, not the other way round.
- **Real people interrupt themselves.** A voice labelled "natural conversation" reading a clean line
  made our streamer sound like an AI. Write loose lines with restarts, "uh", laughs, half-sentences.
- **Give the AI a vocal arc.** Fred, Ralph, Reed, then a modern neural voice, then Fred again when it
  is scared. The audience hears it growing up without being told.

**Screens**
- **Use real screenshots for real things.** Our own game and sites were captured with scripted
  state (`tools/game_shots.mjs`, `site_shots.mjs`, `upload_shots.mjs`). If something is too fast to
  capture (an upload progress bar), animate it in code over the real frame. Cover any operating
  system logo that shows up (for example on an `.exe` icon).
- **Parody everything else.** One joke per site is enough; a placeholder site with no joke is dead
  air.
- **Fact-check anything that looks like history.** Dates, quotes and amounts on the case history
  cards were checked against public sources. The film's argument depends on them.

**Story**
- **Our first cut of the virus act was rejected.** The spread was too fast, the fake sites were not
  funny, the parody of X fell flat, and the streamer sounded synthetic. The rewrite is a failure
  montage: every road the AI tries fails with one clear joke, and only the real thing (the real
  LimeWire post on X) lands. If an act is not working, change the structure, not the polish.

**Sound**
- **Effects 10-12 dB under the voices**, and a quiet room bed (-35/-36 dB). Our first room tone was
  10 dB too loud.
- **Never loudnorm.** It raises clicks and silence to the level of speech. Normalize the voice with
  one linear gain and limit the peaks.
- **Use one sound for one thing.** The same synthesized fart plays in every scene that has one,
  through the same speaker filter. Repetition makes it a running gag.
- **Never use a clip's native audio.** Only re-voiced lines and your own effects.

**Process**
- **Look at stills after every pass.** `capture.mjs --stills` and a contact sheet catch a
  wrong window, a cut-off caption or an off-target cursor in seconds, before you sit through the
  scene.
- **Sound fixes do not need a re-render.** `cues.mjs` + `mix.py` take seconds.
- **Log every paid call.** A ledger turns "this feels expensive" into "the one-take cost $17, cut
  it or keep it".

## 9. Finish the ending yourself

The film ends unfinished on purpose. The AI says so itself: "the ending is not finished. you can finish
it. film your own ending. and post it. the botnet will rate it."

So take this kit and make it:

- a new ending for the Climax: does Danny press the button?
- a sequel: what the AI does with its new voice, or what happens to Kevin, Greg or the anchor;
- a whole new screenlife story about your own desktop.

Fork the repo, change a scene or write a new one, render, mix, and post the result. Tag
**@limewire** and use **#simposterexe**. The botnet will rate it.

Made by LimeWire with AI agents.
