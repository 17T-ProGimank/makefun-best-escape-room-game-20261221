// audio-synth.js — every sound in Meridian Vault, synthesized with WebAudio.
// No audio files, no network: clicks, beeps, lock clunks, chimes and the
// eclipse chord are all oscillators and filtered noise. The context is
// created lazily on the first user gesture, as browsers require.

let ctx = null;
let master = null;

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.15, delay = 0, gain = 0.2, slideTo = null } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noiseBurst({ dur = 0.12, delay = 0, gain = 0.15, freq = 800 } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.8;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(t0);
}

const SOUNDS = {
  click() { tone(660, { type: 'triangle', dur: 0.06, gain: 0.12 }); },
  beep() { tone(880, { type: 'square', dur: 0.07, gain: 0.06 }); },
  deny() { tone(160, { type: 'sawtooth', dur: 0.18, gain: 0.1, slideTo: 110 }); },
  pickup() { tone(523, { dur: 0.1, gain: 0.16 }); tone(784, { dur: 0.14, delay: 0.07, gain: 0.16 }); },
  chime() { [659, 880, 1318].forEach((f, i) => tone(f, { dur: 0.35, delay: i * 0.08, gain: 0.13 })); },
  clunk() { noiseBurst({ dur: 0.14, gain: 0.3, freq: 220 }); tone(90, { dur: 0.2, gain: 0.25, slideTo: 55 }); },
  unlock() {
    noiseBurst({ dur: 0.08, gain: 0.2, freq: 1400 });
    tone(392, { type: 'triangle', dur: 0.16, delay: 0.05, gain: 0.18 });
    tone(587, { type: 'triangle', dur: 0.22, delay: 0.14, gain: 0.18 });
    tone(784, { dur: 0.3, delay: 0.24, gain: 0.16 });
  },
  door() {
    noiseBurst({ dur: 0.7, gain: 0.16, freq: 180 });
    tone(65, { dur: 0.8, gain: 0.28, slideTo: 98 });
    [523, 659, 784].forEach((f, i) => tone(f, { dur: 0.5, delay: 0.35 + i * 0.1, gain: 0.12 }));
  },
  // The eclipse chord: a slow major swell with a shimmering top note.
  eclipse() {
    [262, 330, 392, 523].forEach((f, i) => tone(f, { dur: 1.4, delay: i * 0.12, gain: 0.14 }));
    tone(1046, { dur: 1.2, delay: 0.5, gain: 0.08 });
    tone(1568, { dur: 1.0, delay: 0.75, gain: 0.05 });
    noiseBurst({ dur: 0.9, delay: 0.2, gain: 0.05, freq: 2400 });
  },
};

export function playSound(name) {
  const fn = SOUNDS[name] || SOUNDS.click;
  try { fn(); } catch { /* audio is decoration; never break the game */ }
}

export function unlockAudioOnGesture() { ensureContext(); }
