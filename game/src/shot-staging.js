// shot-staging.js — deterministic screenshot states for Meridian Vault.
// ?shot=room|keypad|dial|victory&seed=1 sets real puzzle-state fields to a
// reachable mid/late-game moment (the same flags the player's clicks set),
// freezes the clock, and lets the normal renderer draw it. No fake art.

import {
  createVaultState, liftRugCorner, tryDeskDrawer, takeMatchbox,
  searchBookshelf, readMural, spinGlobe, lightCandles, selectItem,
  openKeypad, pressKeypadDigit, openDialDoor, cycleDialRing,
  fitCrankGear, oilCrankGear, turnCrank,
} from './puzzle-chain.js';

// Play the real chain up to "LOCK 1 open, mural read, candles lit" — the
// cover moment: six items in hand, objective on LOCK 2.
function stageMidGame(state) {
  liftRugCorner(state);            // brass key
  tryDeskDrawer(state);            // LOCK 1: star lens + journal page
  takeMatchbox(state);
  searchBookshelf(state);          // gilt bookmark (MOON·STAR·COMET)
  spinGlobe(state);                // oil can
  selectItem(state, 'matchbox');
  lightCandles(state);             // candles + hidden ink
  selectItem(state, 'star-lens');
  readMural(state);                // 4·7·2·9
  state.log = [
    'Under the rug corner: a BRASS KEY.',
    'LOCK 1 OPEN \u2014 star lens and journal page found. Through the lens the mural reads 4 \u00b7 7 \u00b7 2 \u00b7 9.',
  ];
  state.selected = 'star-lens';
  return state;
}

function stageKeypad(state) {
  stageMidGame(state);
  openKeypad(state);
  pressKeypadDigit(state, '4');
  pressKeypadDigit(state, '7');
  state.log = ['The keypad waits. The mural said 4 \u00b7 7 \u00b7 2 \u00b7 9.'];
  return state;
}

function stageDial(state) {
  stageMidGame(state);
  openKeypad(state);
  for (const digit of '4729') pressKeypadDigit(state, digit); // LOCK 2: gear in hand
  fitCrankGear(state);
  selectItem(state, 'oil-can');
  oilCrankGear(state);
  // Rings at MOON · STAR · (one step short of COMET) — mid-solve.
  cycleDialRing(state, 1, 1);      // MOON -> STAR on ring 2
  openDialDoor(state);
  state.log = ['Crank fitted and oiled. Rings: MOON \u00b7 STAR \u00b7 MOON \u2014 one ring to go.'];
  state.selected = 'gilt-bookmark';
  return state;
}

function stageVictory(state) {
  stageDial(state);
  cycleDialRing(state, 2, 2);      // MOON -> STAR -> COMET on ring 3
  turnCrank(state);                // LOCK 3: dawn
  state.log = ['MOON \u00b7 STAR \u00b7 COMET \u2014 bolts slide, the great door swings, and dawn pours in. YOU ESCAPED.'];
  return state;
}

const STAGES = {
  room: { build: stageMidGame, elapsedSeconds: 214 },
  keypad: { build: stageKeypad, elapsedSeconds: 262 },
  dial: { build: stageDial, elapsedSeconds: 388 },
  victory: { build: stageVictory, elapsedSeconds: 402 },
};

export function stageShot(shotName) {
  const stage = STAGES[shotName];
  if (!stage) return null;
  const state = stage.build(createVaultState());
  return { state, elapsedSeconds: stage.elapsedSeconds, frozenTime: 2.6 };
}

export function shotNameFromQuery(search) {
  const params = new URLSearchParams(search || '');
  const shot = params.get('shot');
  return shot && STAGES[shot] ? shot : null;
}
