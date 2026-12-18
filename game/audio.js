// Tidebound sound: tiny WebAudio synth, no audio files, mutable.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo, delay) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain || 0.08, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  select() { tone(660, 0.09, 'triangle', 0.05, 880); },
  play() { tone(392, 0.16, 'triangle', 0.09, 587); tone(784, 0.2, 'sine', 0.06, null, 0.07); },
  draw() { tone(520, 0.1, 'sine', 0.045, 760); },
  attack() { tone(180, 0.18, 'sawtooth', 0.07, 70); tone(90, 0.22, 'square', 0.05, 55, 0.02); },
  hurt() { tone(220, 0.2, 'square', 0.06, 110); },
  heal() { tone(523, 0.22, 'sine', 0.07); tone(659, 0.26, 'sine', 0.07, null, 0.1); tone(784, 0.3, 'sine', 0.06, null, 0.2); },
  spell() { tone(880, 0.28, 'triangle', 0.07, 440); tone(1320, 0.2, 'sine', 0.04, 990, 0.08); },
  resonance() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, 'triangle', 0.07, null, i * 0.07)); },
  turn() { tone(440, 0.14, 'triangle', 0.06, 554); },
  win() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.42, 'triangle', 0.09, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'sine', 0.09, null, i * 0.18)); },
};

// A soft harbour ambience: slow filtered noise swells, started on first click.
let ambienceOn = false;
export function startAmbience() {
  if (ambienceOn || muted) return;
  const ac = ensureContext();
  if (!ac) return;
  ambienceOn = true;
  const len = ac.sampleRate * 3;
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 2.4;
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const amp = ac.createGain();
  amp.gain.value = 0.035;
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 0.018;
  lfo.connect(lfoGain).connect(amp.gain);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
  lfo.start();
}
