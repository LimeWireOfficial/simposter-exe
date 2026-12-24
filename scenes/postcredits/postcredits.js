// POST-CREDITS: the garage that night. The Santa glows and sways on its blower;
// the camera drifts back to the bench, and the dead CRT still holds a ghost: "still not paying".
// Picture = gen/postcredits/plate.mp4 (scenes/postcredits/plate.py); this scene only plays it and places the sound.
const { $ } = E;
const DUR = 15.0;

async function build() {}
async function render(t) { await E.seekVideo($('#plate'), Math.min(t, DUR - 0.034)); }

const cues = [
  { at: 0, src: 'audio/sfx/room.wav', gain: -31, loop: true, dur: DUR, fadein: 1.2, fade: 0.8 },
  // the Santa's blower: a low steady fan, slightly muffled by the nylon
  { at: 0, src: 'audio/sfx/fan.wav', gain: -23, loop: true, dur: DUR, fadein: 1.2, fade: 0.8, filter: 'lowpass=f=900', rate: 0.8 },
  { at: 0, src: 'audio/sfx/gen/climax/santa_hiss2.mp3', gain: -32, loop: true, dur: DUR, fadein: 1.5, fade: 0.8 },
  { at: 2.4, src: 'audio/sfx/cloth.wav', gain: -30 },
  { at: 6.1, src: 'audio/sfx/cloth.wav', gain: -32, rate: 0.85 },
  // the ghost on the glass: a faint static crackle as it surfaces, nothing more
  { at: 9.2, src: 'audio/sfx/degauss.wav', gain: -34, rate: 0.6 },
];
window.__cues = cues;

Scene.define({ duration: DUR, build, render, cues });
