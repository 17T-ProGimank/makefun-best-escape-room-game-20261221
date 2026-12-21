// journal-and-hints.js — the clue journal and the three-step hint ladder
// (+30s per hint) that back every lock in Meridian Vault. The ladder text
// and penalty live in puzzle-chain.js; this module owns panel toggling and
// the progress summary the HUD and journal panel share.

import { HINT_LADDERS, currentLock, takeHint } from './puzzle-chain.js';

export function toggleJournal(state) {
  state.panel = state.panel === 'journal' ? null : 'journal';
  return { ok: true, message: 'Journal ' + (state.panel ? 'opened.' : 'closed.'), sound: 'click' };
}

export function toggleHelp(state) {
  state.panel = state.panel === 'help' ? null : 'help';
  return { ok: true, message: 'Help ' + (state.panel ? 'opened.' : 'closed.'), sound: 'click' };
}

export function closePanel(state) {
  const was = state.panel;
  state.panel = null;
  return { ok: Boolean(was), message: was ? 'Panel closed.' : 'Nothing to close.', sound: 'click' };
}

// One hint press: escalates within the current lock's ladder and charges
// the time penalty. The hint text itself lands in the message log.
export function requestHint(state) {
  if (state.won) return { ok: false, message: 'You are already out.', sound: 'deny' };
  return takeHint(state);
}

export function hintProgress(state) {
  const lock = currentLock(state);
  return {
    lock,
    step: Math.min(state.hintLevel[lock] + 1, HINT_LADDERS[lock].length),
    steps: HINT_LADDERS[lock].length,
    hintsUsed: state.hintsUsed,
    penaltySeconds: state.penaltySeconds,
  };
}

// How much of the room's secret layer has been found, for the journal header.
export function clueProgress(state) {
  const found = [
    state.rugLifted,
    state.drawerOpen,
    state.muralRead,
    state.bookmarkFound,
    state.globeOpen,
    state.candlesLit,
    state.hiddenInkRead,
    state.telescopeSeen,
    state.safeOpen,
    state.gearFitted,
    state.gearOiled,
    state.doorOpen,
  ].filter(Boolean).length;
  return { found, total: 12, journalEntries: state.journal.length };
}
