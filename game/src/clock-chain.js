// clock-chain.js — the pendulum-clock sub-chain of Meridian Vault (round 3).
// The journal page and the mural agree: "when both hands kiss the meridian —
// MIDNIGHT, 12:00 — the clock gives up its silver." Setting the stopped
// clock to 12:00 springs a compartment holding the SILVER WINDING KEY, which
// the eclipse rings later demand. Pure state logic; the clock panel is drawn
// by lock-panels.js and the reward/message by puzzle-chain.js.

export const CLOCK_START = { hour: 9, minute: 35 };
export const CLOCK_TARGET = { hour: 12, minute: 0 };
export const CLOCK_CLUE = 'MIDNIGHT MERIDIAN \u00b7 12:00';

export function clockFaceText(state) {
  return `${state.clockHour}:${String(state.clockMinute).padStart(2, '0')}`;
}

export function clockIsAtMidnight(state) {
  return state.clockHour === CLOCK_TARGET.hour && state.clockMinute === CLOCK_TARGET.minute;
}

// Move one hand. Hours wrap 1..12, minutes step by five around the dial.
// Returns true exactly when this move lands both hands on midnight.
export function moveClockHand(state, hand, step) {
  if (hand === 'hour') {
    state.clockHour = ((state.clockHour - 1 + step) % 12 + 12) % 12 + 1;
  } else if (hand === 'minute') {
    state.clockMinute = ((state.clockMinute + step * 5) % 60 + 60) % 60;
  } else {
    return false;
  }
  return clockIsAtMidnight(state);
}

// How far the hands are from midnight, for gentle "warmer/colder" feedback
// that never gives the answer away outright.
export function clockDistanceMinutes(state) {
  const now = (state.clockHour % 12) * 60 + state.clockMinute;
  const target = 0; // 12:00 on a 12-hour dial
  const diff = Math.abs(now - target);
  return Math.min(diff, 720 - diff);
}

export function clockFeedback(state) {
  if (state.clockCompartmentOpen) return 'The compartment hangs open, silver key taken.';
  if (clockIsAtMidnight(state)) return 'Both hands kiss the meridian\u2026';
  const d = clockDistanceMinutes(state);
  if (d <= 30) return 'The mechanism ticks eagerly. Very close to the meridian hour.';
  if (d <= 120) return 'A faint tick. The clock wants a particular hour.';
  return 'Dead hands. The journal named an hour \u2014 set the hands to it.';
}
