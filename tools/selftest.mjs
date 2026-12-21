// tools/selftest.mjs — plays Meridian Vault's whole puzzle chain in Node
// against the pure state module (no DOM): gating, wrong answers, the hint
// ladder, side depth and the victory conditions. Run: node tools/selftest.mjs

import assert from 'node:assert/strict';
import {
  HOTSPOTS, ITEMS, SAFE_CODE, DIAL_ANSWER, createVaultState, hasItem,
  locksOpen, currentLock, objectiveFor, selectItem, clickHotspot,
  pressKeypadDigit, cycleDialRing, dialIsCorrect, fitCrankGear,
  oilCrankGear, turnCrank, takeHint, starRating, endingText,
} from '../game/src/puzzle-chain.js';
import { stageShot } from '../game/src/shot-staging.js';

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`  ok ${passed}. ${name}`);
}

console.log('Meridian Vault selftest');

check('14 hotspots, 7 items, code and dial answer are the designed ones', () => {
  assert.equal(HOTSPOTS.length, 14);
  assert.equal(Object.keys(ITEMS).length, 7);
  assert.equal(SAFE_CODE, '4729');
  assert.deepEqual(DIAL_ANSWER, ['MOON', 'STAR', 'COMET']);
});

check('fresh state: no locks open, objective points at LOCK 1', () => {
  const s = createVaultState();
  assert.equal(locksOpen(s), 0);
  assert.equal(currentLock(s), 1);
  assert.match(objectiveFor(s), /LOCK 1/);
});

check('drawer refuses without the brass key', () => {
  const s = createVaultState();
  const r = clickHotspot(s, 'drawer');
  assert.equal(r.ok, false);
  assert.equal(s.drawerOpen, false);
});

check('rug corner hides the brass key, already in hand', () => {
  const s = createVaultState();
  clickHotspot(s, 'rug');
  assert.ok(hasItem(s, 'brass-key'));
  assert.equal(s.selected, 'brass-key');
  assert.equal(clickHotspot(s, 'rug').ok, false); // only dust now
});

check('key must be selected to open the drawer', () => {
  const s = createVaultState();
  clickHotspot(s, 'rug');
  selectItem(s, 'brass-key'); // put it away
  assert.equal(s.selected, null);
  assert.equal(clickHotspot(s, 'drawer').ok, false);
  selectItem(s, 'brass-key');
  assert.equal(clickHotspot(s, 'drawer').ok, true);
});

check('LOCK 1 gives star lens + journal page', () => {
  const s = createVaultState();
  clickHotspot(s, 'rug');
  clickHotspot(s, 'drawer');
  assert.ok(s.drawerOpen);
  assert.ok(hasItem(s, 'star-lens'));
  assert.ok(hasItem(s, 'journal-page'));
  assert.equal(locksOpen(s), 1);
  assert.equal(currentLock(s), 2);
});

check('mural numbers are unreadable without the lens selected', () => {
  const s = createVaultState();
  assert.equal(clickHotspot(s, 'mural').ok, false);
  clickHotspot(s, 'rug');
  clickHotspot(s, 'drawer');
  selectItem(s, 'journal-page');
  assert.equal(clickHotspot(s, 'mural').ok, false);
  assert.equal(s.muralRead, false);
});

check('lens reads 4-7-2-9 off the mural and journals it', () => {
  const s = createVaultState();
  clickHotspot(s, 'rug');
  clickHotspot(s, 'drawer'); // lens lands in hand
  assert.equal(s.selected, 'star-lens');
  const r = clickHotspot(s, 'mural');
  assert.equal(r.ok, true);
  assert.match(r.message, /4 \u00b7 7 \u00b7 2 \u00b7 9/);
  assert.ok(s.journal.some((e) => e.includes('4729') || e.includes('4 \u00b7 7')));
});

check('wrong keypad code shakes, clears, and keeps the safe shut', () => {
  const s = createVaultState();
  clickHotspot(s, 'safe');
  assert.equal(s.panel, 'keypad');
  for (const d of '1234') pressKeypadDigit(s, d);
  assert.equal(s.safeOpen, false);
  assert.equal(s.keypadEntry, '');
  assert.ok(s.keypadShake > 0);
});

check('4729 opens LOCK 2 and yields the crank gear', () => {
  const s = createVaultState();
  clickHotspot(s, 'rug');
  clickHotspot(s, 'drawer');
  clickHotspot(s, 'safe');
  let last;
  for (const d of '4729') last = pressKeypadDigit(s, d);
  assert.equal(last.ok, true);
  assert.ok(s.safeOpen);
  assert.ok(hasItem(s, 'crank-gear'));
  assert.equal(s.panel, null);
  assert.equal(currentLock(s), 3);
});

check('matchbox on the desk lights the candles', () => {
  const s = createVaultState();
  assert.equal(clickHotspot(s, 'candles').ok, false); // no matches yet
  clickHotspot(s, 'matchbox');
  assert.ok(hasItem(s, 'matchbox'));
  assert.equal(clickHotspot(s, 'candles').ok, true);
  assert.ok(s.candlesLit);
});

check('candlelight reveals the hidden ink when the journal page is carried', () => {
  const s = createVaultState();
  clickHotspot(s, 'rug');
  clickHotspot(s, 'drawer');
  clickHotspot(s, 'matchbox');
  clickHotspot(s, 'candles');
  assert.ok(s.hiddenInkRead);
  assert.ok(s.journal.some((e) => e.includes('hidden ink')));
});

check('bookshelf gilt spines give the bookmark and the dial order', () => {
  const s = createVaultState();
  const r = clickHotspot(s, 'bookshelf');
  assert.equal(r.ok, true);
  assert.ok(hasItem(s, 'gilt-bookmark'));
  assert.match(r.message, /MOON \u00b7 STAR \u00b7 COMET/);
});

check('globe is hollow: spinning it yields the oil can', () => {
  const s = createVaultState();
  clickHotspot(s, 'globe');
  assert.ok(s.globeOpen);
  assert.ok(hasItem(s, 'oil-can'));
  assert.equal(clickHotspot(s, 'globe').ok, false);
});

check('telescope opens its panel and journals the comet', () => {
  const s = createVaultState();
  clickHotspot(s, 'telescope');
  assert.equal(s.panel, 'telescope');
  assert.ok(s.telescopeSeen);
});

check('crank cannot be fitted before the safe gives it up', () => {
  const s = createVaultState();
  assert.equal(fitCrankGear(s).ok, false);
  assert.equal(turnCrank(s).ok, false);
});

check('fitted but rusted crank refuses to turn', () => {
  const s = createVaultState();
  clickHotspot(s, 'safe');
  for (const d of '4729') pressKeypadDigit(s, d);
  assert.equal(s.selected, 'crank-gear'); // lands in hand
  assert.equal(fitCrankGear(s).ok, true);
  assert.equal(turnCrank(s).ok, false);
  assert.equal(s.won, false);
});

check('oil needs the can in hand; then the crank frees', () => {
  const s = createVaultState();
  clickHotspot(s, 'safe');
  for (const d of '4729') pressKeypadDigit(s, d);
  fitCrankGear(s); // gear already in hand
  assert.equal(oilCrankGear(s).ok, false); // no oil can yet
  clickHotspot(s, 'globe');
  selectItem(s, 'crank-gear');
  assert.equal(oilCrankGear(s).ok, false); // can not selected
  selectItem(s, 'oil-can');
  assert.equal(oilCrankGear(s).ok, true);
  assert.ok(s.gearOiled);
});

check('wrong dial order grinds but does not open', () => {
  const s = createVaultState();
  clickHotspot(s, 'safe');
  for (const d of '4729') pressKeypadDigit(s, d);
  clickHotspot(s, 'globe');
  selectItem(s, 'crank-gear');
  fitCrankGear(s);
  selectItem(s, 'oil-can');
  oilCrankGear(s);
  assert.equal(dialIsCorrect(s), false); // MOON MOON MOON
  assert.equal(turnCrank(s).ok, false);
  assert.equal(s.won, false);
});

check('dial rings cycle both ways through all six symbols', () => {
  const s = createVaultState();
  cycleDialRing(s, 0, -1);
  assert.equal(s.dial[0], 5); // wraps to KEY
  cycleDialRing(s, 0, 1);
  assert.equal(s.dial[0], 0);
  for (let i = 0; i < 6; i++) cycleDialRing(s, 1, 1);
  assert.equal(s.dial[1], 0);
});

check('full honest playthrough escapes with all three locks', () => {
  const s = createVaultState();
  clickHotspot(s, 'rug');
  clickHotspot(s, 'drawer');                    // LOCK 1
  clickHotspot(s, 'matchbox');
  clickHotspot(s, 'candles');
  clickHotspot(s, 'bookshelf');
  clickHotspot(s, 'globe');
  selectItem(s, 'star-lens');
  clickHotspot(s, 'mural');
  clickHotspot(s, 'safe');
  for (const d of '4729') pressKeypadDigit(s, d); // LOCK 2, gear in hand
  clickHotspot(s, 'door');                        // fits via inventory verb
  assert.ok(s.gearFitted);
  selectItem(s, 'oil-can');
  clickHotspot(s, 'door');                        // oils via inventory verb
  assert.ok(s.gearOiled);
  cycleDialRing(s, 1, 1);                         // STAR
  cycleDialRing(s, 2, 2);                         // COMET
  assert.ok(dialIsCorrect(s));
  const r = turnCrank(s);                         // LOCK 3
  assert.equal(r.ok, true);
  assert.ok(s.won && s.doorOpen);
  assert.equal(locksOpen(s), 3);
  assert.equal(s.inventory.length, 7);
});

check('hint ladder escalates per lock and charges +30s each', () => {
  const s = createVaultState();
  const first = takeHint(s);
  assert.match(first.message, /HINT \(LOCK 1, \+30s\)/);
  const second = takeHint(s);
  assert.notEqual(first.message, second.message);
  assert.equal(s.hintsUsed, 2);
  assert.equal(s.penaltySeconds, 60);
  takeHint(s);
  const capped = takeHint(s); // ladder tops out, still charges
  assert.equal(s.penaltySeconds, 120);
  assert.ok(capped.message.length > 10);
});

check('star rating rewards speed and hint-free escapes', () => {
  assert.equal(starRating(180, 0), 3);
  assert.equal(starRating(180, 1), 2);
  assert.equal(starRating(400, 2), 2);
  assert.equal(starRating(900, 5), 1);
});

check('ending text differs for hint-free vs hinted escapes', () => {
  const clean = createVaultState();
  const helped = createVaultState();
  takeHint(helped);
  assert.notEqual(endingText(clean), endingText(helped));
});

check('staged room shot: LOCK 1 open, 6 items, mural read, candles lit', () => {
  const { state } = stageShot('room');
  assert.ok(state.drawerOpen && !state.safeOpen && !state.doorOpen);
  assert.equal(state.inventory.length, 6);
  for (const id of ['star-lens', 'journal-page', 'matchbox', 'oil-can', 'gilt-bookmark'])
    assert.ok(hasItem(state, id), id);
  assert.ok(state.muralRead && state.candlesLit);
  assert.equal(state.panel, null);
});

check('staged keypad shot: panel open with 47 entered', () => {
  const { state } = stageShot('keypad');
  assert.equal(state.panel, 'keypad');
  assert.equal(state.keypadEntry, '47');
  assert.ok(state.muralRead);
});

check('staged dial shot: gear fitted+oiled, rings MOON STAR MOON', () => {
  const { state } = stageShot('dial');
  assert.equal(state.panel, 'dial');
  assert.ok(state.safeOpen && state.gearFitted && state.gearOiled);
  assert.deepEqual(state.dial, [0, 1, 0]);
  assert.equal(state.inventory.length, 7);
});

check('staged victory shot: door open, won, three locks', () => {
  const { state } = stageShot('victory');
  assert.ok(state.won && state.doorOpen);
  assert.equal(locksOpen(state), 3);
});

check('unknown shot names stage nothing', () => {
  assert.equal(stageShot('nope'), null);
});

console.log(`\nMeridian Vault selftest: ${passed} checks passed.`);
