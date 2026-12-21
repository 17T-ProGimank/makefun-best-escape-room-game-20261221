// audio-synth.js — every sound is synthesized with WebAudio: no audio files, no network.
// Clicks, keypad beeps, lock clunks, dial ratchets, a victory chime and a soft clock tick.
let ctx = null, muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slide = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.15, when = 0, freq = 800) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t = a.currentTime + when, len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start(t);
}
export const sfx = {
  click: () => tone(660, 0.06, 'triangle', 0.08),
  hover: () => tone(880, 0.03, 'sine', 0.02),
  pickup: () => { tone(523, 0.1, 'triangle', 0.1); tone(784, 0.14, 'triangle', 0.1, 0.07); },
  beep: () => tone(1175, 0.07, 'square', 0.05),
  buzz: () => tone(140, 0.28, 'sawtooth', 0.1, 0, -40),
  clunk: () => { noise(0.18, 0.25, 0, 500); tone(90, 0.3, 'sine', 0.22, 0, -30); tone(392, 0.2, 'triangle', 0.08, 0.12); },
  ratchet: () => { noise(0.05, 0.12, 0, 2400); tone(220, 0.05, 'square', 0.04); },
  align: () => [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, i * 0.09)),
  tick: () => noise(0.03, 0.03, 0, 3000),
  chime: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.5, 'sine', 0.11, i * 0.13)),
  creak: () => tone(110, 0.7, 'sawtooth', 0.05, 0, 90),
};
