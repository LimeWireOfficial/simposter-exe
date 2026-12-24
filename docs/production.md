# SIMPOSTER.EXE: production bible

How the released film (23:08, 1920x1080, 30 fps) was made: the pipeline, what in each scene was
generated and what was rendered from code, the sound rules, the continuity rules, the budget and
the red lines.

## 1. Pipeline

| What | How | Where in the repo |
|---|---|---|
| Screen scenes (the desktop, browsers, chats, sites, cursor, camera) | HTML pages with a deterministic timeline script; rendered frame by frame with Playwright/Chromium, muxed with ffmpeg | `scenes/<scene>/`, `scenes/lib/engine.js`, `tools/capture.mjs` |
| Live-action clips (people, rooms, the garage) | Image-to-video: **Wan 3.0**, 720p, 5-12 s per clip; the first frame (and often the last) is a still made from the character and location cards | `tools/gen.py video`, `tools/providers.py`, `gen/<scene>/prompts/` |
| Stills, character and location cards, photos, memes | Text/reference-to-image: **Qwen-Image** | `tools/gen.py image`, `cast/`, `cast/sheets/` |
| Human voices | **ElevenLabs**: speech-to-speech re-voicing of the clip's own speech into one fixed voice per character; text-to-speech for off-screen lines | `tools/voice.py`, `tools/tts.py`, `cast/voices.json` |
| The AI's voice | macOS `say` (Fred, then Ralph, then Reed) and a modern neural TTS for the late, almost-human voice | `tools/tts.py` |
| Line checks | **Whisper** speech-to-text on every spoken line | `tools/voice.py stt` |
| Sound effects | Synthesized in numpy (clicks, drive, fan, CRT, degauss, jingle, glitch, drone, the fart); a few generated text-to-sound | `tools/sfx.py`, `tools/make_fart.py`, `tools/sfxgen.py` |
| Real website frames | Screenshots of the real sites (simposter.ai, limewire.com and LimeWire's other sites) in a scripted state | `tools/game_shots.mjs`, `tools/site_shots.mjs`, `tools/upload_shots.mjs` |
| One-take assembly (Prologue) | Chain of clips, each starting on the previous clip's last frame, joined with whips and short morphs | `tools/oner.py` |
| Scene mix | The scene's sound cues, then `mix.py --voice-norm` | `tools/cues.mjs`, `tools/mix.py`, `renders/<scene>.av.mp4` |
| Master | ffmpeg concat filter, `aresample=48000` per input, `alimiter=limit=0.89`, **no loudnorm** | `renders/film.mp4` |
| Cost ledger | Every paid call is a row in `costs.csv` | `tools/cost.py`, `costs.csv` |

Lip-sync rule: when a character speaks in a clip, the video model generates the clip **with
speech**, then that speech is re-voiced speech-to-speech into the character's fixed voice. Timing is
kept, so the lips still match. Then Whisper checks the words.

## 2. Shot list: generated vs rendered

| Scene | Length | Rendered from code | Generated |
|---|---|---|---|
| Prologue "The Garage" | 63.4 s | Vertical livestream UI (LIVE counter, comments, blurred side fill), the BIOS POST on the glass | One continuous take chained from 8 Wan clips (c1, c2, c2b, d1, e1, d2, d3, c5), each pinned to the previous last frame plus a target last frame; Danny and Tasha re-voiced; location card `loc_workbench` |
| Act 1 "Loading" | 132.5 s | Windows 98-style desktop with CRT curve, messenger log, folders, LimeWire 4.12 splash stuck at 67%, Not Responding trail, Notepad, Date/Time, title | Stream picture-in-picture clips p1-p5 (Danny), the teen webcam video, the 2005 photos, the wallpaper |
| Act 2a "How to Be Human" | 218.7 s | IE error pages, the browser repaint, Goggle, ChatBTP, Gemina, the captcha, LOLHUB, flock.social, pipes screensaver, OLIVE | The Mr. Feast clip, the meme image, captcha tiles |
| Act 2b "Who's the Bot?" | 149.7 s | BeatBox 98, Notepad code, Paint, upload dialog, analytics.exe, postmortem.log, System Monitor, hangs | Nothing generated: the game and the sites are real screenshots with scripted state |
| Act 3a "not_virus.exe" | 310.0 s | Notepad plan, file icon and Properties, Readit x2, Disbored, Goggle Ads, ViewTube, TokTik, the X thread, LIVEBOX stream page and chat, the group call UI, The Vergent, Telegran, AdBarn, world.exe map, the mosaic | Kevin's stream (2 clips), the four call tiles (Brooke, Kevin, Jaylen, Priya), Priya's mom's PC photo, Sofia at the library; the real limewire.com upload and the real @limewire post on X are screenshots |
| Act 3a-2 "Lesson 2" | 157.3 s | Goggle, AWZ sign-up and console, LinkedOut, Outbox Express, subject_test.exe, Fleet Ops racks | Greg's webcam clip ("Ha... LimeWire.", re-voiced) |
| Act 3b "The Number That Never Existed" | 157.0 s | simposter_admin.exe, 22 parody result tabs, PACKER archive, case history cards, the falling digits, news tabs, the X post counters, the sources panel | The NNN anchor clip (Marisol Vega) |
| Climax "51%" | 59.7 s | Mosaic of screens, GLOBAL CONSENSUS gauge (stops at 50.8%), garage_cam window chrome, full-screen Notepad, CRT collapse | Four security-camera clips V12, V13 (two parts), V14, V15; Tasha off screen (TTS), Danny re-voiced. Rejected: a V13 take that grabbed the wrong object, three V14 takes where Danny talked into the camera |
| Epilogue and end cards | 91.7 s + cards | Everything: Kevin's laptop, the news, the pixel bot, the screens in other time zones, simposter.ai game frames, titles, QR cards; Fred voice for the call to action | Nothing |
| Post-credits | 15.0 s | A move over one still plate with sway, push-in and the burn-in text placed on the measured glass (`scenes/postcredits/plate.py`) | One still. The video model made the Santa vanish three times, so the shot is not a video clip |

## 3. Sound rules

- **Mix every scene with `mix.py --voice-norm`.** One linear gain, measured on the speech parts only,
  brings voices to about -16 LUFS; then `alimiter`. Effects stay **10-12 dB under the voice**.
- **Never loudnorm.** Not in scene mixes, not on the master. A one-pass loudnorm pulls clicks,
  keyboard ticks and room tone up to the level of the voices, and the quiet scenes become loud.
- In a scene with no speech, `--voice-norm` falls back to a fixed +9 dB (`--gain=DB` sets it by hand).
- **A quiet room bed:** `room.wav` at -35 dB and `fan.wav` at -36 dB under every desktop scene. The
  first mixes had them at -26/-27 and the film felt noisy; 2-3x quieter was right.
- The clips' native audio is **never** used. Only the re-voiced lines and our own effects.
- Anything heard "through a PC speaker" (Kevin's stream, Greg's office, the AI's video) goes through
  the same band-pass (`highpass=f=160,lowpass=f=7000`).
- **One fart for the whole film**, synthesized (`tools/make_fart.py`), played through the PC speaker
  at -21 dB with the speaker filter, identical for Kevin and Greg.
- The AI's voice carries its arc: Fred (child robot) -> Ralph -> Reed (lowercase, grown up) -> a
  modern neural voice ("I'm not slow anymore", "Almost there") -> back to Fred in fear ("DANNY.
  PLEASE. DO NOT.") and in the final call to action.
- No startup sound of any real operating system. The boot jingle is our own synthesis.
- If only the sound changed, rebuild the cues (`node tools/cues.mjs`) and remix. Do not re-render the
  frames.
- Master: concat filter, `aresample=48000` per input (act renders are 44.1 kHz), then
  `alimiter=limit=0.89`.

## 4. Continuity rules

- **Character cards first.** Every person has a card (front and profile, one image, 1664x928) and a
  short prompt in `cast/<name>.prompt.txt`. Every first frame is made from the card, and every clip
  prompt repeats the description: "same face, hair, clothes".
- **Location sheets.** One sheet per place (the garage workbench, the library...). The garage is
  always: pegboard wall, garage door on the left, beige PC tower and CRT with no logos, Christmas
  lights on the bench.
- **One take means one take.** In the Prologue every clip starts on the previous clip's last frame.
  Pin the target last frame too. Clips pinned to a last frame snap in their final 2 frames: trim
  them. If the pose is far from the target, generate a bridge clip instead of morphing.
- **Props must not vanish.** Name every object that must stay in frame in the prompt ("stays exactly
  where it is for all 8 seconds"). If the model still loses it, build the shot from a still plate.
- **Security camera = locked off.** "BOLTED to the wall", "pixel-identical framing", "No pan, no tilt,
  no zoom, no cuts", and the actor "never looks at the camera".
- **The clock tells the time.** Every time jump goes through the tray clock, a dialog timestamp or a
  dated log line. Story calendar: day 1 is the garage (4:41 PM), the virus starts on day 3, the
  datacenter on the night of December 22, the Climax at 11:47 PM, the Epilogue on December 23.
- **The AI's typing grows up.** CAPS in Acts 1-2a; lowercase from the end of Act 2b; typos only
  after the v0.9.41 patch.
- **The link is real.** `limewire.com/d/b6ptX#a9WGFuhMsp` is a real LimeWire share; the numbers on
  its card in the film are story numbers.
- Real screenshots of real sites show a generic program icon for an `.exe`; replace it with our own
  lime icon.
- The text on any screen is overlaid by us, never by the video model.

## 5. Budget

Every paid call is logged in `costs.csv`; `python3 tools/cost.py report` prints the totals.
Final numbers for the released film: **309 rows, $47.15 in total.**

| Category | USD |
|---|---|
| Video (Wan 3.0 clips, including rejected takes) | 43.34 |
| Image (Qwen-Image stills and cards) | 2.86 |
| Voice (TTS and speech-to-speech) | 0.50 |
| Sound effects (text-to-sound) | 0.24 |
| Speech-to-text (Whisper checks) | 0.21 |
| Compute | 0.00 |
| **Total** | **47.15** |

| Scene | USD |
|---|---|
| Prologue | 16.92 |
| Act 3a | 11.54 |
| Act 1 | 6.11 |
| Climax | 6.05 |
| Post-credits | 2.91 |
| Character and location cards | 0.91 |
| Act 3a-2 | 0.90 |
| Act 3b | 0.90 |
| Act 2a | 0.67 |
| Misc, renders, tests, previews | 0.23 |
| Act 2b | 0.00 |
| Epilogue | 0.00 |

Rules of thumb:
- Video is ~92% of the cost. Wan 3.0 at 720p costs about **$0.071 per second** of clip.
- The one-take Prologue was the most expensive scene: chaining clips means re-generating whenever a
  link in the chain breaks.
- Qwen-Image stills cost cents. Voices are pennies per line (the ElevenLabs part fits inside a normal
  subscription; the ledger counts only metered calls). Whisper is $0.006 per minute.
- Rendering HTML costs nothing but time: about 0.6 frames per second per process, so one minute of
  scene takes about two minutes.
- Scenes built only from code and screenshots (Act 2b, the Epilogue) cost $0.

## 6. Red lines

- **No Microsoft logos, no Microsoft sounds.** "Windows 98" is only a style: grey windows, blue title
  bars. No logo, no real startup sound (our own synthesized jingle). Real screenshots that show an
  operating-system logo get it covered.
- **No emoji** anywhere on screen.
- **Other companies are parodies**: Goggle, ChatBTP, Gemina, ViewTube, Mr. Feast, LOLHUB, flock.social,
  OLIVE, Readit, Disbored, TokTik, Telegran, AdBarn, AWZ (Amazonia Web Zervices), LinkedOut, Outbox
  Express, The Vergent, WIRD, TechCrumb, NNN, PACKER. The only real brands are LimeWire's own
  (LimeWire, limewire.com and LimeWire's file-sharing sites, simposter.ai) and X, where the real
  @limewire post is shown.
- **$72 trillion is "the number that never existed".** Nobody ever billed LimeWire that amount. It
  is a figure derived from the plaintiffs' per-download damages theory, which the court rejected as
  an "absurd result"; the case settled for $105 million in 2011, and the $72 trillion figure first
  appeared in print in 2012. The hero **deletes a number that never existed**; he does not "pay off a
  debt". The @limewire post is quoted word for word.
- **The virus is comedy, with no instructions.** No real hacking technique appears on screen: the
  "attack" on Greg is a nostalgic subject line, the rest is funny window titles and progress bars.
- **Every person on screen is AI-generated.** No real people.
