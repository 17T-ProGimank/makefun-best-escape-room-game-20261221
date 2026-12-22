// shot-staging.js — screenshot states for Meridian Vault, built by PLAYING
// the real puzzle chain (never by faking flags), so every screenshot is a
// genuinely reachable game state: ?shot=room|keypad|eclipse|victory&seed=1.
//   room    late game: locks 1-2 open, eclipse rings revealed and wound,
//           full 10-item inventory, TIMED badge, objective naming the finale
//   keypad  LOCK 2 close-up, 47·· entered, mural clue inset beside it
//   eclipse the finale panel: chart inset, rings CRESCENT·FULL·NEW
//   victory graded ending: ECLIPSE MASTER, 3 stars, full stats row

import {
  adjustClock, alignEclipse, clickHotspot, createVaultState, cycleDialRing,
  oilCrankGear, pressKeypadDigit, rotateRing, selectItem,
  startGame, turnCrank, windMoonRings,
} from './puzzle-chain.js';

function playOpening(state) {
  clickHotspot(state, 'rug');            // brass key (auto-selected)
  clickHotspot(state, 'drawer');         // LOCK 1: lens + journal page
  clickHotspot(state, 'desk-top');       // matchbox (auto-selected)
  clickHotspot(state, 'candles');        // lit + hidden ink
  clickHotspot(state, 'bookshelf');      // gilt bookmark
  selectItem(state, 'star-lens');
  clickHotspot(state, 'mural');          // code 4·7·2·9
}

function playSideChains(state) {
  clickHotspot(state, 'armchair');       // star token (auto-selected)
  clickHotspot(state, 'orrery');         // eclipse chart
  clickHotspot(state, 'globe');          // oil can
  clickHotspot(state, 'clock');          // open clock panel
  for (let i = 0; i < 5; i++) adjustClock(state, 'minute', 1); // 9:35 -> 9:00
  for (let i = 0; i < 3; i++) adjustClock(state, 'hour', 1);   // 9:00 -> 12:00, silver key
  state.panel = null;
}

function playSafeAndDial(state) {
  clickHotspot(state, 'safe');
  for (const d of '4729') pressKeypadDigit(state, d); // LOCK 2: crank gear
  clickHotspot(state, 'door');           // holding the gear: fits it directly
  state.panel = 'dial';
  selectItem(state, 'oil-can');
  oilCrankGear(state);
  cycleDialRing(state, 1);               // MOON·STAR·MOON
  cycleDialRing(state, 2);
  cycleDialRing(state, 2);               // MOON·STAR·COMET
  turnCrank(state);                      // reveals the eclipse rings
}

function playToEclipse(state) {
  playOpening(state);
  playSideChains(state);
  playSafeAndDial(state);
  selectItem(state, 'silver-key');
  windMoonRings(state);
}

export function stageShot(name) {
  if (name === 'keypad') {
    const state = createVaultState('story');
    startGame(state, 'story');
    playOpening(state);
    clickHotspot(state, 'safe');
    pressKeypadDigit(state, '4');
    pressKeypadDigit(state, '7');
    state.elapsedSeconds = 95;
    return state;
  }
  if (name === 'eclipse') {
    const state = createVaultState('timed');
    startGame(state, 'timed');
    playToEclipse(state);
    rotateRing(state, 0);                // CRESCENT
    rotateRing(state, 1); rotateRing(state, 1); rotateRing(state, 1); // FULL
    // Inner ring still NEW: one rotation from the chart's HALF, mid-solve.
    selectItem(state, 'eclipse-chart');
    state.panel = 'eclipse';
    state.elapsedSeconds = 195;
    state.timeLeftSeconds = 405;
    state.log = ['Moon rings: CRESCENT \u00b7 FULL \u00b7 NEW. The chart says the inner ring wants HALF.'];
    return state;
  }
  if (name === 'victory') {
    const state = createVaultState('purist');
    startGame(state, 'purist');
    playToEclipse(state);
    rotateRing(state, 0);
    rotateRing(state, 1); rotateRing(state, 1); rotateRing(state, 1);
    rotateRing(state, 2); rotateRing(state, 2);
    selectItem(state, 'eclipse-chart');
    alignEclipse(state);                 // door opens, graded ending
    state.elapsedSeconds = 284;
    return state;
  }
  // Default 'room': the cover shot, late game in a single frame.
  const state = createVaultState('timed');
  startGame(state, 'timed');
  playToEclipse(state);
  rotateRing(state, 0);
  rotateRing(state, 1); rotateRing(state, 1); rotateRing(state, 1);
  rotateRing(state, 2); rotateRing(state, 2);
  selectItem(state, 'eclipse-chart');
  state.panel = null;                    // back to the room, finale pending
  state.elapsedSeconds = 138;
  state.timeLeftSeconds = 462;           // 07:42 on the clock
  state.log = ['Eclipse rings wound with silver, aligned to the chart. Click the door to finish Lock 3.'];
  return state;
}

export const SHOT_NAMES = ['room', 'keypad', 'eclipse', 'victory'];
