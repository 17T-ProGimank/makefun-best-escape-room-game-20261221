// journal-and-hints.js — the clue journal and the escalating hint ladder.
// Hints only ever escalate within a stage, cost +30s, and are refused
// outright in Purist mode. Four stages: the three locks, then the eclipse
// finale that lives inside Lock 3.

export const HINT_PENALTY_SECONDS = 30;

export const HINT_LADDERS = {
  1: [
    'Something small and brass hides where feet never step.',
    'Lift the curled corner of the rug, then use what you find on the desk drawer.',
    'Take the BRASS KEY under the rug corner, select it, and click the desk drawer (LOCK 1).',
  ],
  2: [
    'The code is painted on the wall \u2014 but your eyes alone cannot read it.',
    'Select the STAR LENS, then study the star-chart mural. Four numbered stars, west to east.',
    'With the lens, the mural reads 4 \u00b7 7 \u00b7 2 \u00b7 9. Enter 4729 on the safe keypad (LOCK 2).',
  ],
  3: [
    'The door wants three symbols, a crank, oil for rust \u2014 and silver for the moons.',
    'Gilt spines give MOON\u00b7STAR\u00b7COMET. Crank gear is in the safe, oil in the globe, and the clock hides a silver key at midnight.',
    'Fit + oil the crank, set MOON \u00b7 STAR \u00b7 COMET, turn it \u2014 then wind the eclipse rings with the SILVER KEY from the clock (set it to 12:00).',
  ],
  4: [
    'The eclipse rings do not want force. They want the chart read properly.',
    'A star token (armchair cushion) opens the orrery: inside is the ECLIPSE CHART with the three phases.',
    'Hold the ECLIPSE CHART, wind with the SILVER KEY, and align CRESCENT \u00b7 FULL \u00b7 HALF, outer ring to inner.',
  ],
};

// Which stage the player is stuck on, derived from the chain flags.
export function hintStageFor(state) {
  if (!state.drawerOpen) return 1;
  if (!state.safeOpen) return 2;
  if (!state.eclipseRevealed) return 3;
  return 4;
}

export function recordClue(state, entry) {
  if (!state.journal.includes(entry)) state.journal.push(entry);
}

export function takeHint(state) {
  if (state.mode === 'purist') {
    const message = 'PURIST MODE: the hint ladder is nailed shut. Trust the journal.';
    state.log.push(message);
    return { ok: false, message, sound: 'deny' };
  }
  if (state.won) return { ok: false, message: 'You are already out.', sound: 'click' };
  const stage = hintStageFor(state);
  const ladder = HINT_LADDERS[stage];
  const level = Math.min(state.hintLevel[stage] || 0, ladder.length - 1);
  state.hintLevel[stage] = Math.min(level + 1, ladder.length - 1);
  state.hintsUsed += 1;
  state.penaltySeconds += HINT_PENALTY_SECONDS;
  const label = stage === 4 ? 'ECLIPSE FINALE' : `LOCK ${stage}`;
  const message = `HINT (${label}, +${HINT_PENALTY_SECONDS}s): ${ladder[level]}`;
  state.log.push(message);
  if (state.log.length > 6) state.log.shift();
  return { ok: true, message, sound: 'beep' };
}
