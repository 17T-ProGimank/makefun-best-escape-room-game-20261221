// selftest.mjs — proves Meridian Vault (round 3) in Node: honest counts,
// gating order, wrong answers rejected, the clock chain, the eclipse
// finale, modes, graded endings, shot staging and a full playthrough.
//   node tools/selftest.mjs

import {
  HOTSPOTS, ITEMS, adjustClock, alignEclipse, clickHotspot, createVaultState,
  cycleDialRing, endingFor, fitCrankGear, locksOpen, objectiveFor,
  oilCrankGear, pressKeypadDigit, rotateRing, selectItem, startGame,
  takeHint, turnCrank, windMoonRings,
} from '../game/src/puzzle-chain.js';
import { ECLIPSE_ANSWER, MOON_PHASES, eclipseIsAligned } from '../game/src/eclipse-finale.js';
import { CLOCK_TARGET, clockIsAtMidnight } from '../game/src/clock-chain.js';
import { HINT_LADDERS } from '../game/src/journal-and-hints.js';
import { MODES, gradeEnding } from '../game/src/modes-and-endings.js';
import { stageShot } from '../game/src/shot-staging.js';

let passed = 0;
let failed = 0;
function check(name, condition) {
  if (condition) { passed += 1; console.log(`  ok   ${name}`); }
  else { failed += 1; console.log(`  FAIL ${name}`); }
}

function freshStarted(mode = 'story') {
  const s = createVaultState(mode);
  startGame(s, mode);
  return s;
}

function playToEclipse(s) {
  clickHotspot(s, 'rug');
  clickHotspot(s, 'drawer');
  clickHotspot(s, 'desk-top');
  clickHotspot(s, 'candles');
  clickHotspot(s, 'bookshelf');
  selectItem(s, 'star-lens');
  clickHotspot(s, 'mural');
  clickHotspot(s, 'armchair');
  clickHotspot(s, 'orrery');
  clickHotspot(s, 'globe');
  clickHotspot(s, 'clock');
  for (let i = 0; i < 5; i++) adjustClock(s, 'minute', 1);
  for (let i = 0; i < 3; i++) adjustClock(s, 'hour', 1);
  s.panel = null;
  clickHotspot(s, 'safe');
  for (const d of '4729') pressKeypadDigit(s, d);
  clickHotspot(s, 'door'); // holding the gear: fits it directly
  s.panel = 'dial';
  selectItem(s, 'oil-can');
  oilCrankGear(s);
  cycleDialRing(s, 1);
  cycleDialRing(s, 2);
  cycleDialRing(s, 2);
  turnCrank(s);
  return s;
}

console.log('counts (every number the README claims)');
check('22 hotspots implemented', HOTSPOTS.length === 22);
check('10 inventory items implemented', Object.keys(ITEMS).length === 10);
check('3 modes implemented', Object.keys(MODES).length === 3);
check('hint ladders cover 4 stages x 3 steps',
  Object.keys(HINT_LADDERS).length === 4 &&
  Object.values(HINT_LADDERS).every((l) => l.length === 3));
check('eclipse answer is CRESCENT/FULL/HALF',
  ECLIPSE_ANSWER.map((i) => MOON_PHASES[i]).join('/') === 'CRESCENT/FULL/HALF');
check('clock target is 12:00', CLOCK_TARGET.hour === 12 && CLOCK_TARGET.minute === 0);

console.log('gating: wrong order and wrong answers are refused');
{
  const s = freshStarted();
  check('drawer refuses without the brass key', !clickHotspot(s, 'drawer').ok && !s.drawerOpen);
  check('mural shows no code without the lens', !clickHotspot(s, 'mural').ok && !s.muralRead);
  check('orrery refuses without the star token', !clickHotspot(s, 'orrery').ok && !s.chartFound);
  clickHotspot(s, 'safe');
  for (const d of '1234') pressKeypadDigit(s, d);
  check('keypad rejects wrong code 1234', !s.safeOpen && s.keypadEntry === '');
  s.panel = null;
  clickHotspot(s, 'door');
  check('crank refuses with an empty socket', !turnCrank(s).ok && !s.eclipseRevealed);
  check('align refuses before the finale exists', !alignEclipse(s).ok);
  check('wind refuses before the finale exists', !windMoonRings(s).ok);
  check('rotate refuses before the finale exists', !rotateRing(s, 0).ok);
}

console.log('clock chain: silver only at midnight');
{
  const s = freshStarted();
  clickHotspot(s, 'clock');
  adjustClock(s, 'hour', 1); // 10:35
  check('no silver key at 10:35', !s.inventory.includes('silver-key') && !s.clockCompartmentOpen);
  for (let i = 0; i < 5; i++) adjustClock(s, 'minute', 1); // 10:00
  adjustClock(s, 'hour', 1); // 11:00
  check('no silver key at 11:00', !s.inventory.includes('silver-key'));
  const landed = adjustClock(s, 'hour', 1); // 12:00
  check('silver key springs out at 12:00',
    landed.ok && clockIsAtMidnight(s) && s.inventory.includes('silver-key'));
  check('journal recorded the clock clue', s.journal.some((j) => j.includes('SILVER WINDING KEY')));
}

console.log('lock 3 gating: fit, oil, order');
{
  const s = freshStarted();
  clickHotspot(s, 'rug'); clickHotspot(s, 'drawer');
  selectItem(s, 'star-lens'); clickHotspot(s, 'mural');
  clickHotspot(s, 'safe');
  for (const d of '4729') pressKeypadDigit(s, d);
  clickHotspot(s, 'door');
  check('oil refuses before the gear is fitted', !oilCrankGear(s).ok);
  // Clicking the door while holding the gear fits it directly.
  s.panel = null;
  selectItem(s, 'crank-gear'); // toggle off (pickup auto-selected it)
  selectItem(s, 'crank-gear'); // hold it again
  check('gear fits when held and door clicked', clickHotspot(s, 'door').ok && s.gearFitted);
  check('fitting twice is refused', !fitCrankGear(s).ok);
  check('rusted crank refuses to turn', !turnCrank(s).ok && !s.eclipseRevealed);
  clickHotspot(s, 'globe'); // oil can, auto-selected
  s.panel = 'dial';
  check('oil frees the crank', oilCrankGear(s).ok && s.gearOiled);
  check('wrong dial order refuses (MOON/MOON/MOON)', !turnCrank(s).ok && !s.eclipseRevealed);
  cycleDialRing(s, 1); cycleDialRing(s, 2); cycleDialRing(s, 2);
  check('MOON/STAR/COMET reveals the eclipse rings',
    turnCrank(s).ok && s.eclipseRevealed && s.panel === 'eclipse' && !s.won);
}

console.log('eclipse finale gating');
{
  const s = playToEclipse(freshStarted());
  check('rings refuse to rotate while slack', !rotateRing(s, 0).ok);
  check('align refuses while slack', !alignEclipse(s).ok);
  selectItem(s, 'silver-key');
  check('silver key winds the rings', windMoonRings(s).ok && s.ringsWound);
  rotateRing(s, 0); // outer CRESCENT (right)
  rotateRing(s, 1); // middle CRESCENT (wrong: chart wants FULL)
  selectItem(s, 'eclipse-chart');
  const before = [...s.moonRings];
  const wrong = alignEclipse(s);
  const changed = s.moonRings.filter((v, i) => v !== before[i]).length;
  check('wrong alignment shakes and resets exactly one ring',
    !wrong.ok && changed === 1 && s.moonRings[1] === 0 && !s.won);
  check('objective names the eclipse finale', objectiveFor(s).startsWith('ECLIPSE FINALE'));
}
{
  // No chart held: even a correct alignment is refused (no brute force).
  const s = playToEclipse(freshStarted());
  selectItem(s, 'silver-key'); windMoonRings(s);
  rotateRing(s, 0);
  rotateRing(s, 1); rotateRing(s, 1); rotateRing(s, 1);
  rotateRing(s, 2); rotateRing(s, 2);
  check('rings are aligned on paper', eclipseIsAligned(s));
  selectItem(s, 'brass-key');
  check('align refuses when the chart is not held', !alignEclipse(s).ok && !s.won);
  selectItem(s, 'eclipse-chart');
  check('align succeeds holding the chart', alignEclipse(s).ok && s.won && s.doorOpen);
}

console.log('modes and hints');
{
  const purist = freshStarted('purist');
  const refused = takeHint(purist);
  check('purist mode refuses hints', !refused.ok && purist.hintsUsed === 0);
  const story = freshStarted('story');
  const h1 = takeHint(story);
  const h2 = takeHint(story);
  check('story hints escalate and cost 30s each',
    h1.ok && h2.ok && h1.message !== h2.message && story.penaltySeconds === 60);
  const timed = freshStarted('timed');
  check('timed mode starts at 10:00', timed.timeLeftSeconds === 600);
}

console.log('graded endings');
check('purist clean run = ECLIPSE MASTER, 3 stars',
  gradeEnding({ mode: 'purist', hintsUsed: 0, elapsedSeconds: 500, timeLeftSeconds: 0 }).id === 'eclipse-master');
check('timed with margin, no hints = ECLIPSE MASTER',
  gradeEnding({ mode: 'timed', hintsUsed: 0, elapsedSeconds: 300, timeLeftSeconds: 300 }).stars === 3);
check('two hints = VAULT ESCAPED, 2 stars',
  gradeEnding({ mode: 'story', hintsUsed: 2, elapsedSeconds: 500, timeLeftSeconds: 0 }).id === 'vault-escaped');
check('many hints = SCRAPED OUT, 1 star',
  gradeEnding({ mode: 'story', hintsUsed: 5, elapsedSeconds: 500, timeLeftSeconds: 0 }).id === 'scraped-out');
check('expired timed clock cannot grade above scraped',
  gradeEnding({ mode: 'timed', hintsUsed: 1, elapsedSeconds: 700, timeLeftSeconds: 0 }).id === 'scraped-out');

console.log('full playthrough');
{
  const s = playToEclipse(freshStarted('purist'));
  selectItem(s, 'silver-key'); windMoonRings(s);
  rotateRing(s, 0);
  rotateRing(s, 1); rotateRing(s, 1); rotateRing(s, 1);
  rotateRing(s, 2); rotateRing(s, 2);
  selectItem(s, 'eclipse-chart');
  alignEclipse(s);
  s.elapsedSeconds = 300;
  check('full playthrough wins with all 3 locks open', s.won && locksOpen(s) === 3);
  check('full playthrough collects all 10 items', s.inventory.length === 10);
  check(`journal holds 10+ clues (got ${s.journal.length})`, s.journal.length >= 10);
  check('purist full run grades ECLIPSE MASTER', endingFor(s).id === 'eclipse-master');
  // Determinism: replay and compare the observable end state.
  const again = playToEclipse(freshStarted('purist'));
  selectItem(again, 'silver-key'); windMoonRings(again);
  rotateRing(again, 0);
  rotateRing(again, 1); rotateRing(again, 1); rotateRing(again, 1);
  rotateRing(again, 2); rotateRing(again, 2);
  selectItem(again, 'eclipse-chart');
  alignEclipse(again);
  check('deterministic replay: same inventory, journal, rings',
    JSON.stringify(again.inventory) === JSON.stringify(s.inventory) &&
    JSON.stringify(again.journal) === JSON.stringify(s.journal) &&
    JSON.stringify(again.moonRings) === JSON.stringify(s.moonRings));
}

console.log('every hotspot answers');
{
  let allAnswered = true;
  for (const spot of HOTSPOTS) {
    const s = freshStarted();
    const r = clickHotspot(s, spot.id);
    if (!r || typeof r.message !== 'string' || r.message.length === 0) allAnswered = false;
  }
  check('all 22 hotspots return a message', allAnswered);
}

console.log('shot staging states are real and reachable');
{
  const room = stageShot('room');
  check('room shot: locks 1-2 open, finale revealed, 10 items, timed',
    room.drawerOpen && room.safeOpen && !room.doorOpen && room.eclipseRevealed &&
    room.inventory.length === 10 && room.mode === 'timed' && room.panel === null);
  const keypad = stageShot('keypad');
  check('keypad shot: 47 entered, mural read, panel open',
    keypad.keypadEntry === '47' && keypad.muralRead && keypad.panel === 'keypad');
  const eclipse = stageShot('eclipse');
  check('eclipse shot: panel open, wound, chart held, inner ring NEW',
    eclipse.panel === 'eclipse' && eclipse.ringsWound &&
    eclipse.selected === 'eclipse-chart' && eclipse.moonRings.join(',') === '1,3,0');
  const victory = stageShot('victory');
  check('victory shot: won, purist, ECLIPSE MASTER',
    victory.won && victory.mode === 'purist' && endingFor(victory).id === 'eclipse-master');
}

console.log(`\n${passed}/${passed + failed} checks passed`);
if (failed > 0) process.exitCode = 1;
