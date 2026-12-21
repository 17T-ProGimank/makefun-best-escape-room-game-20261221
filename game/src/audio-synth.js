// audio-synth.js — tiny WebAudio synth for Meridian Vault: no audio files,
// every sound is oscillators and filtered noise, created on first user click.

let audioContext = null;

export function ensureAudio() {
  if (audioContext) {
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioContext = new Ctor();
  return audioContext;
}

function tone(freq, { type = 'sine', at = 0, dur = 0.16, gain = 0.16, slideTo = null } = {}) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

function noiseBurst({ at = 0, dur = 0.3, gain = 0.12, freq = 320 } = {}) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime + at;
  const frames = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start(start);
}

const SOUNDS = {
  click() { tone(660, { type: 'triangle', dur: 0.07, gain: 0.08 }); },
  pickup() {
    tone(784, { type: 'triangle', dur: 0.12, gain: 0.13 });
    tone(1175, { type: 'triangle', at: 0.08, dur: 0.18, gain: 0.13 });
  },
  beep() { tone(1046, { type: 'square', dur: 0.08, gain: 0.05 }); },
  deny() {
    tone(196, { type: 'square', dur: 0.16, gain: 0.07 });
    tone(147, { type: 'square', at: 0.13, dur: 0.2, gain: 0.07 });
  },
  clunk() {
    tone(92, { type: 'sine', dur: 0.28, gain: 0.3, slideTo: 55 });
    noiseBurst({ dur: 0.14, gain: 0.1, freq: 500 });
  },
  unlock() {
    tone(523, { type: 'triangle', dur: 0.14, gain: 0.14 });
    tone(784, { type: 'triangle', at: 0.1, dur: 0.14, gain: 0.14 });
    tone(1046, { type: 'triangle', at: 0.2, dur: 0.3, gain: 0.15 });
    noiseBurst({ at: 0.02, dur: 0.1, gain: 0.06, freq: 2400 });
  },
  chime() {
    for (const [i, freq] of [880, 1108, 1318, 1760].entries())
      tone(freq, { type: 'sine', at: i * 0.09, dur: 0.42, gain: 0.09 });
  },
  door() {
    noiseBurst({ dur: 1.1, gain: 0.2, freq: 180 });
    tone(65, { type: 'sine', dur: 1.1, gain: 0.3, slideTo: 49 });
    tone(523, { type: 'triangle', at: 0.55, dur: 0.5, gain: 0.12 });
    tone(784, { type: 'triangle', at: 0.75, dur: 0.7, gain: 0.12 });
    tone(1046, { type: 'triangle', at: 0.95, dur: 0.9, gain: 0.12 });
  },
};

export function playSound(name) {
  const play = SOUNDS[name] || SOUNDS.click;
  try { play(); } catch { /* audio is decoration; never break the game */ }
}
