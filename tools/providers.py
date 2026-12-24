"""Generation providers — plug in your own.

Every paid generation in the film went through one of these calls. The public kit ships them
as abstract stubs: wire each one to whatever service you use (hosted API, local model, a friend
with a GPU). The rest of the toolchain (gen.py, tts.py, voice.py, sfxgen.py) only talks to this
file.

What we used for the released film:
  video_i2v  -> Wan 3.0 image-to-video (720P, 5-12 s, first/last frame pinning, native speech audio)
  image      -> Qwen-Image (stills, character/location cards, first frames; reference images)
  tts        -> ElevenLabs text-to-speech (one fixed voice per character, cast/voices.json)
  tts_modern -> a modern neural TTS voice for the AI's late, almost-human voice
  sts        -> ElevenLabs speech-to-speech (re-voice a clip's speech into the character's voice,
                keeps timing so lip-sync survives)
  stt        -> Whisper (verify every spoken line)
  sfx        -> ElevenLabs text-to-sound (a few effects; most were synthesized in tools/sfx.py)

Keys: read them from environment variables you choose; never commit them.
"""
from pathlib import Path


class NotConfigured(NotImplementedError):
    pass


def _todo(name, hint):
    raise NotConfigured(f"tools/providers.py: {name}() is a stub. {hint}")


def video_i2v(prompt: str, out: Path, *, first: Path | None = None, last: Path | None = None,
              refs: list[Path] = (), ratio: str = "16:9", resolution: str = "720P",
              duration: int = 8, audio: bool = True) -> Path:
    """Wan 3.0 call: image-to-video. Write an mp4 to `out` and return it.

    first/last: pin the first and/or last frame (chain one long take by passing the previous
    clip's last frame as `first`). refs: extra reference images for identity/location
    consistency. audio=True asks for native audio (speech is then re-voiced with sts()).
    """
    _todo("video_i2v", "Connect a Wan 3.0 (or any image-to-video) endpoint.")


def image(prompt: str, out: Path, *, refs: list[Path] = (), size: str = "1328*1328", n: int = 1,
          negative: str = "text, watermark, logo, cartoon, deformed hands") -> list[Path]:
    """Qwen-Image call: text(+reference images)-to-image. Write PNG(s) and return their paths."""
    _todo("image", "Connect a Qwen-Image (or any image model) endpoint.")


def tts(text: str, voice_id: str, out: Path, *, stability: float = 0.4, style: float = 0.3,
        model: str = "eleven_multilingual_v2") -> Path:
    """ElevenLabs call: text-to-speech with a fixed voice id from cast/voices.json."""
    _todo("tts", "Connect ElevenLabs text-to-speech (or another TTS).")


def tts_modern(text: str, voice: str, out: Path, *, instructions: str = "") -> Path:
    """The AI's late, almost-human voice. Write wav."""
    _todo("tts_modern", "Connect any modern TTS.")


def sts(src_wav: Path, voice_id: str, out: Path, *, keep_background: bool = False) -> Path:
    """ElevenLabs call: speech-to-speech. Same timing as src, new voice."""
    _todo("sts", "Connect ElevenLabs speech-to-speech (or any voice conversion).")


def stt(src_wav: Path) -> list[dict]:
    """Whisper call: return [{'start': s, 'end': s, 'text': str}, ...]."""
    _todo("stt", "Connect Whisper (API or local).")


def sfx(prompt: str, out: Path, *, duration: float | None = None) -> Path:
    """ElevenLabs call: text-to-sound effect."""
    _todo("sfx", "Connect a text-to-sound model, or synthesize with tools/sfx.py.")
