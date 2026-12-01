// Sound effects synthesised with WebAudio: no sound files. The context starts on the first click or key press,
// as browsers require; before that every call is silent.
let ac = null;

export function unlockAudio() {
  if (ac) return;
  try {
    ac = new AudioContext();
  } catch {
    ac = null;
  }
}

function tone(freq, dur, { type = 'sine', vol = 0.12, slide = 0, delay = 0 } = {}) {
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(ac.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function noise(dur, vol = 0.08, hp = 800) {
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = buf; f.type = 'highpass'; f.frequency.value = hp; g.gain.value = vol;
  src.connect(f).connect(g).connect(ac.destination);
  src.start();
}

export const SFX = {
  till: () => { noise(0.12, 0.1, 300); tone(110, 0.1, { type: 'triangle', vol: 0.08 }); },
  sow: () => { tone(660, 0.06, { vol: 0.06 }); tone(880, 0.07, { vol: 0.05, delay: 0.05 }); },
  water: () => noise(0.35, 0.06, 2200),
  refill: () => { noise(0.25, 0.05, 1200); tone(300, 0.25, { slide: 300, vol: 0.05 }); },
  harvest: () => { tone(523, 0.08, { type: 'triangle' }); tone(784, 0.12, { type: 'triangle', delay: 0.07 }); },
  compost: () => noise(0.18, 0.08, 200),
  coins: () => { tone(988, 0.06, { type: 'square', vol: 0.04 }); tone(1319, 0.1, { type: 'square', vol: 0.04, delay: 0.06 }); },
  fail: () => tone(180, 0.12, { type: 'triangle', vol: 0.07, slide: -60 }),
  night: () => [392, 330, 262].forEach((f, i) => tone(f, 0.4, { type: 'sine', vol: 0.07, delay: i * 0.18 })),
  click: () => tone(720, 0.03, { type: 'square', vol: 0.03 }),
};
