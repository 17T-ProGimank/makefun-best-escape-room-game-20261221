// puzzle-chain.js — the pure puzzle state of Meridian Vault (round 3).
// No DOM, no canvas, no timers: every rule of the chain lives here (with
// clock-chain.js, eclipse-finale.js, journal-and-hints.js and
// modes-and-endings.js) so tools/selftest.mjs can play the whole escape in
// Node and prove the gating.
//
// The chain, in one room, three locks and an eclipse finale:
//   LOCK 1  brass key under the rug corner -> desk drawer -> star lens + journal page
//   LOCK 2  star lens reads the mural numbers 4·7·2·9 -> keypad safe -> crank gear
//   CLOCK   journal + mural say MIDNIGHT 12:00 -> set the clock -> silver winding key
//   ORRERY  star token in the armchair cushion -> orrery -> eclipse chart
//   LOCK 3  gilt spines MOON·STAR·COMET + fitted, oiled crank -> reveals moon rings
//   FINALE  wind rings with the silver key, hold the chart, align
//           CRESCENT·FULL·HALF -> the door opens to dawn
// Side depth: matchbox -> candles -> hidden ink; telescope comet at midnight;
// gilt bookmark; 22 hotspots, 10 items, a clue journal, an escalating hint
// ladder, three modes and three graded endings.

import { CLOCK_START, clockFaceText, clockFeedback, moveClockHand } from './clock-chain.js';
import {
  MOON_PHASES, eclipseIsAligned, ringsText, rotateMoonRing, testEclipseAlignment,
} from './eclipse-finale.js';
import { recordClue, takeHint } from './journal-and-hints.js';
import { TIMED_LIMIT_SECONDS, gradeEnding, isValidMode } from './modes-and-endings.js';

export { takeHint };
export const SAFE_CODE = '4729';
export const DIAL_SYMBOLS = ['MOON', 'STAR', 'COMET', 'EYE', 'WAVE', 'KEY'];
export const DIAL_ANSWER = ['MOON', 'STAR', 'COMET'];

export const ITEMS = {
  'brass-key':       { name: 'Brass Key',       short: 'BRASS KEY',  blurb: 'Warm from under the rug. It fits the desk drawer.' },
  'star-lens':       { name: 'Star Lens',       short: 'STAR LENS',  blurb: 'Ground glass that makes faint ink flare gold.' },
  'journal-page':    { name: 'Journal Page',    short: 'JOURNAL',    blurb: '\u201cWhen both hands kiss the meridian \u2014 midnight \u2014 the clock gives up its silver.\u201d' },
  'matchbox':        { name: 'Matchbox',        short: 'MATCHBOX',   blurb: 'Three dry matches. The candles are waiting.' },
  'gilt-bookmark':   { name: 'Gilt Bookmark',   short: 'BOOKMARK',   blurb: 'Stamped: MOON \u00b7 STAR \u00b7 COMET \u2014 the order the gilt spines keep.' },
  'oil-can':         { name: 'Oil Can',         short: 'OIL CAN',    blurb: 'Machine oil, hidden inside the hollow globe.' },
  'star-token':      { name: 'Star Token',      short: 'STAR TOKEN', blurb: 'A brass token stamped with a star. Something has a star-shaped slot.' },
  'eclipse-chart':   { name: 'Eclipse Chart',   short: 'ECLIPSE CHART', blurb: 'Three moons, outer to inner: CRESCENT \u00b7 FULL \u00b7 HALF.' },
  'silver-key':      { name: 'Silver Winding Key', short: 'SILVER KEY', blurb: 'Cold silver from the clock. It winds moon rings.' },
  'crank-gear':      { name: 'Crank Gear',      short: 'CRANK GEAR', blurb: 'The vault door\u2019s missing crank. Its teeth are rusted stiff.' },
};
export const ITEM_ORDER = Object.keys(ITEMS);

// Twenty-two clickable hotspots in the single room, hit-test priority order.
export const HOTSPOTS = [
  { id: 'rug',        label: 'Rug corner',          hint: 'The corner is curled, as if lifted often.' },
  { id: 'drawer',     label: 'Desk drawer \u00b7 LOCK 1', hint: 'A brass lock, polished by thumbs.' },
  { id: 'desk-top',   label: 'Desk top',            hint: 'Papers, an inkwell, a matchbox.' },
  { id: 'bookshelf',  label: 'Gilt-spine books',    hint: 'Three spines are gilded: moon, star, comet.' },
  { id: 'mural',      label: 'Star-chart mural',    hint: 'The Meridian Line, painted in plain sight.' },
  { id: 'telescope',  label: 'Telescope',           hint: 'Still aimed at tonight\u2019s comet.' },
  { id: 'globe',      label: 'Globe',               hint: 'It spins too freely \u2014 hollow?' },
  { id: 'candles',    label: 'Candles',             hint: 'Two tall candles, unlit.' },
  { id: 'clock',      label: 'Pendulum clock',      hint: 'Stopped at 9:35. The journal named an hour.' },
  { id: 'orrery',     label: 'Orrery',              hint: 'Brass planets, and a star-shaped slot.' },
  { id: 'armchair',   label: 'Armchair',            hint: 'Deep cushions. Things slip down there.' },
  { id: 'chart-wall', label: 'Moon-phase frame',    hint: 'Three empty moon circles wait for a chart.' },
  { id: 'astrolabe',  label: 'Astrolabe',           hint: 'Rings within rings, like the door.' },
  { id: 'portrait',   label: 'Portrait',            hint: 'The astronomer, watching the clock.' },
  { id: 'fireplace',  label: 'Fireplace',           hint: 'Cold ash. No fire tonight.' },
  { id: 'coat-stand', label: 'Coat stand',          hint: 'A coat with deep, empty pockets.' },
  { id: 'window',     label: 'Moon window',         hint: 'Moonlight pools on the floorboards.' },
  { id: 'lamp',       label: 'Desk lamp',           hint: 'A green banker\u2019s lamp, warm and steady.' },
  { id: 'papers',     label: 'Star papers',         hint: 'Orbit tables, coffee rings, one circled date.' },
  { id: 'grate',      label: 'Floor grate',         hint: 'A draught from somewhere below.' },
  { id: 'safe',       label: 'Keypad safe \u00b7 LOCK 2', hint: 'Four digits. The mural must know them.' },
  { id: 'door',       label: 'Dial vault door \u00b7 LOCK 3', hint: 'Symbol rings, a crank socket, moon rings behind.' },
];

export function createVaultState(mode = 'story') {
  return {
    mode: isValidMode(mode) ? mode : 'story',
    started: false,
    inventory: [],
    selected: null,
    rugLifted: false,
    drawerOpen: false,          // LOCK 1
    muralRead: false,
    candlesLit: false,
    hiddenInkRead: false,
    telescopeSeen: false,
    globeOpen: false,
    bookmarkFound: false,
    tokenFound: false,
    orreryOpen: false,
    chartFound: false,
    clockHour: CLOCK_START.hour,
    clockMinute: CLOCK_START.minute,
    clockCompartmentOpen: false,
    safeOpen: false,            // LOCK 2
    gearFitted: false,
    gearOiled: false,
    dial: [0, 0, 0],
    dialSolved: false,
    eclipseRevealed: false,     // LOCK 3 finale phase
    ringsWound: false,
    moonRings: [0, 0, 0],
    doorOpen: false,            // LOCK 3
    won: false,
    keypadEntry: '',
    shake: 0,
    hintsUsed: 0,
    hintLevel: { 1: 0, 2: 0, 3: 0, 4: 0 },
    penaltySeconds: 0,
    elapsedSeconds: 0,
    timeLeftSeconds: TIMED_LIMIT_SECONDS,
    journal: [],
    log: ['The vault door clicks shut behind you. Three locks and an eclipse stand between you and dawn.'],
    panel: null, // 'keypad'|'dial'|'eclipse'|'clock'|'telescope'|'journal'|'help'|null
    crankTurns: 0,
    alignAttempts: 0,
  };
}

export function startGame(state, mode) {
  if (isValidMode(mode)) state.mode = mode;
  state.started = true;
  return result(state, true,
    `${state.mode.toUpperCase()} MODE. Search the room \u2014 something brass hides in plain sight.`, 'chime');
}

export function hasItem(state, id) { return state.inventory.includes(id); }

export function locksOpen(state) {
  return (state.drawerOpen ? 1 : 0) + (state.safeOpen ? 1 : 0) + (state.doorOpen ? 1 : 0);
}

export function currentLock(state) {
  if (!state.drawerOpen) return 1;
  if (!state.safeOpen) return 2;
  return 3;
}

export function objectiveFor(state) {
  if (state.won) return 'You are out. Dawn over the observatory roof.';
  if (!state.drawerOpen && !hasItem(state, 'brass-key'))
    return 'LOCK 1 \u00b7 Search the room \u2014 something brass hides in plain sight.';
  if (!state.drawerOpen)
    return 'LOCK 1 \u00b7 Select the Brass Key, then click the desk drawer.';
  if (!state.muralRead)
    return 'LOCK 2 \u00b7 Select the Star Lens and read the star-chart mural.';
  if (!state.safeOpen)
    return 'LOCK 2 \u00b7 The mural read 4 \u00b7 7 \u00b7 2 \u00b7 9 \u2014 crack the keypad safe.';
  if (!state.eclipseRevealed && !state.gearFitted)
    return 'LOCK 3 \u00b7 Fit the Crank Gear into the vault door socket.';
  if (!state.eclipseRevealed && !state.gearOiled)
    return 'LOCK 3 \u00b7 The crank is rusted stiff \u2014 oil hides in the hollow globe.';
  if (!state.eclipseRevealed)
    return 'LOCK 3 \u00b7 Set MOON \u00b7 STAR \u00b7 COMET on the rings and turn the crank.';
  if (!hasItem(state, 'silver-key'))
    return 'ECLIPSE FINALE \u00b7 The moon rings need the SILVER KEY \u2014 the clock gives it up at 12:00.';
  if (!state.chartFound)
    return 'ECLIPSE FINALE \u00b7 Find the ECLIPSE CHART \u2014 a star token opens the orrery.';
  if (!state.ringsWound)
    return 'ECLIPSE FINALE \u00b7 Wind the moon rings with the Silver Key.';
  return 'ECLIPSE FINALE \u00b7 Hold the Eclipse Chart and align CRESCENT \u00b7 FULL \u00b7 HALF.';
}

function give(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
  state.selected = id;
}

function result(state, ok, message, sound) {
  state.log.push(message);
  if (state.log.length > 6) state.log.shift();
  return { ok, message, sound };
}

export function selectItem(state, id) {
  if (!hasItem(state, id)) return result(state, false, 'You do not carry that.', 'deny');
  state.selected = state.selected === id ? null : id;
  const item = ITEMS[id];
  return result(state, true,
    state.selected ? `${item.name} in hand. ${item.blurb}` : `${item.name} put away.`, 'click');
}

// --- room hotspot actions ----------------------------------------------------

export function liftRugCorner(state) {
  if (state.rugLifted) return result(state, false, 'Only dust under the rug now.', 'click');
  state.rugLifted = true;
  give(state, 'brass-key');
  recordClue(state, 'Under the rug corner: a BRASS KEY.');
  return result(state, true, 'Under the rug corner: a BRASS KEY. It is already in your hand.', 'pickup');
}

export function tryDeskDrawer(state) {
  if (state.drawerOpen)
    return result(state, false, 'The drawer is open and empty \u2014 lens and journal page taken.', 'click');
  if (state.selected !== 'brass-key') {
    if (hasItem(state, 'brass-key'))
      return result(state, false, 'Locked. Select the Brass Key first, then click the drawer.', 'deny');
    return result(state, false, 'LOCK 1: the desk drawer is locked. It wants a small brass key.', 'deny');
  }
  state.drawerOpen = true;
  give(state, 'star-lens');
  if (!hasItem(state, 'journal-page')) state.inventory.push('journal-page');
  recordClue(state, 'Drawer: STAR LENS + JOURNAL PAGE. \u201cThe wall remembers the numbers.\u201d');
  recordClue(state, 'Journal: \u201cWhen both hands kiss the meridian \u2014 MIDNIGHT, 12:00 \u2014 the clock gives up its silver.\u201d');
  return result(state, true,
    'LOCK 1 OPEN \u2014 star lens and journal page. The journal whispers: midnight, the clock, silver.',
    'unlock');
}

export function searchDeskTop(state) {
  if (hasItem(state, 'matchbox'))
    return result(state, false, 'Orbit tables and a cold inkwell. Nothing else to take.', 'click');
  give(state, 'matchbox');
  recordClue(state, 'Desk top: a MATCHBOX. The candles could use it.');
  return result(state, true, 'Taken: MATCHBOX. The two tall candles are unlit.', 'pickup');
}

export function searchBookshelf(state) {
  if (!state.bookmarkFound) {
    state.bookmarkFound = true;
    give(state, 'gilt-bookmark');
    recordClue(state, 'Gilt spines, left to right: MOON \u00b7 STAR \u00b7 COMET. A bookmark confirms it.');
    return result(state, true,
      'Three gilt spines: MOON \u00b7 STAR \u00b7 COMET. A GILT BOOKMARK slips out \u2014 same order stamped on it.',
      'pickup');
  }
  return result(state, false,
    'Gilt spines read MOON \u00b7 STAR \u00b7 COMET. The rest is star atlases and dust.', 'click');
}

export function readMural(state) {
  if (state.selected !== 'star-lens') {
    if (hasItem(state, 'star-lens'))
      return result(state, false,
        'Faint stars, no numbers. Select the Star Lens, then look again. (Banner: MIDNIGHT MERIDIAN 12:00.)', 'deny');
    return result(state, false,
      'The Meridian Line under a banner: \u201cMIDNIGHT MERIDIAN \u00b7 12:00\u201d. Four bright stars, numbers too faint to read.', 'click');
  }
  if (!state.muralRead) {
    state.muralRead = true;
    recordClue(state, 'Through the lens, the Meridian Line reads 4 \u00b7 7 \u00b7 2 \u00b7 9, west to east.');
    return result(state, true,
      'Through the lens the mural flares gold: 4 \u00b7 7 \u00b7 2 \u00b7 9 along the Meridian Line.',
      'chime');
  }
  return result(state, true, 'The mural still reads 4 \u00b7 7 \u00b7 2 \u00b7 9, west to east.', 'click');
}

export function lookThroughTelescope(state) {
  state.panel = 'telescope';
  if (!state.telescopeSeen) {
    state.telescopeSeen = true;
    recordClue(state, 'Telescope: the comet crosses the meridian at MIDNIGHT \u2014 12:00. COMET is real.');
    return result(state, true, 'The telescope shows tonight\u2019s comet, crossing the meridian at midnight.', 'chime');
  }
  return result(state, true, 'The comet hangs exactly where the chart promised.', 'click');
}

export function spinGlobe(state) {
  if (state.globeOpen)
    return result(state, false, 'The globe\u2019s hollow hemisphere is empty now.', 'click');
  state.globeOpen = true;
  give(state, 'oil-can');
  recordClue(state, 'The globe is hollow: an OIL CAN was hidden inside.');
  return result(state, true,
    'The globe spins, clicks, and splits along its equator: an OIL CAN inside.', 'pickup');
}

export function lightCandles(state) {
  const ink = 'Candlelight wakes hidden ink on the journal page: \u201cRings turn moon, star, comet. Oil before force. Silver winds the moons.\u201d';
  if (state.candlesLit) {
    if (hasItem(state, 'journal-page') && !state.hiddenInkRead) {
      state.hiddenInkRead = true;
      recordClue(state, ink);
      return result(state, true, ink, 'chime');
    }
    return result(state, false, 'The candles burn steady, gilding the desk.', 'click');
  }
  if (state.selected !== 'matchbox') {
    if (hasItem(state, 'matchbox'))
      return result(state, false, 'Select the Matchbox, then click the candles.', 'deny');
    return result(state, false, 'Unlit candles. You would need matches \u2014 check the desk top.', 'deny');
  }
  state.candlesLit = true;
  recordClue(state, 'Candles lit. Warm light pools over the desk.');
  if (hasItem(state, 'journal-page')) {
    state.hiddenInkRead = true;
    recordClue(state, ink);
    return result(state, true, `Candles lit \u2014 and ${ink.charAt(0).toLowerCase()}${ink.slice(1)}`, 'chime');
  }
  return result(state, true, 'Candles lit. The room breathes warmer.', 'pickup');
}

export function searchArmchair(state) {
  if (state.tokenFound)
    return result(state, false, 'Deep cushions, no more secrets. The token was the prize.', 'click');
  state.tokenFound = true;
  give(state, 'star-token');
  recordClue(state, 'Armchair cushion: a STAR TOKEN. The orrery has a star-shaped slot.');
  return result(state, true,
    'Down the armchair cushion: a brass STAR TOKEN. The orrery has a star-shaped slot\u2026', 'pickup');
}

export function openOrrery(state) {
  if (state.orreryOpen)
    return result(state, false, 'The orrery\u2019s little planets turn over an empty compartment.', 'click');
  if (state.selected !== 'star-token') {
    if (hasItem(state, 'star-token'))
      return result(state, false, 'Select the Star Token, then click the orrery\u2019s star slot.', 'deny');
    return result(state, false,
      'The orrery will not turn. A star-shaped slot waits for a token \u2014 search the soft places.', 'deny');
  }
  state.orreryOpen = true;
  state.chartFound = true;
  give(state, 'eclipse-chart');
  recordClue(state, 'Orrery compartment: the ECLIPSE CHART \u2014 CRESCENT \u00b7 FULL \u00b7 HALF, outer to inner.');
  return result(state, true,
    'The token seats, planets whir, a compartment opens: the ECLIPSE CHART \u2014 CRESCENT \u00b7 FULL \u00b7 HALF.',
    'unlock');
}

export function inspectChartWall(state) {
  recordClue(state, 'Moon-phase frame: three empty circles \u2014 outer, middle, inner. A chart belongs here.');
  return result(state, false,
    state.chartFound
      ? 'Three empty moon circles. Your eclipse chart fills them: CRESCENT \u00b7 FULL \u00b7 HALF.'
      : 'A frame with three empty moon circles: outer, middle, inner. The chart that fills it is hidden somewhere.',
    'click');
}

export function inspectAstrolabe(state) {
  recordClue(state, 'Astrolabe: rings within rings. The door\u2019s moon rings work the same way.');
  return result(state, false,
    'Rings within rings, each turning free. The vault door hides the same idea, bigger.', 'click');
}

export function inspectPortrait(state) {
  return result(state, false,
    'The astronomer, painted watching the clock. Even in oils, she waits for midnight.', 'click');
}

export function inspectFireplace(state) {
  return result(state, false,
    'Cold ash and a poker. Whatever warmth this room gets tonight comes from candles.', 'click');
}

export function inspectCoatStand(state) {
  return result(state, false,
    'A heavy coat, pockets empty but for lint and a ticket stub dated tonight.', 'click');
}

export function inspectWindow(state) {
  return result(state, false,
    'Moonlight through arched glass. The roof beyond is where dawn will find you.', 'click');
}

export function inspectLamp(state) {
  return result(state, false, 'The banker\u2019s lamp hums green-gold over the star papers.', 'click');
}

export function inspectPapers(state) {
  recordClue(state, 'Star papers: one date circled \u2014 tonight. The comet\u2019s perihelion, at midnight.');
  return result(state, false,
    'Orbit tables. Tonight is circled three times: the comet\u2019s perihelion, at midnight.', 'click');
}

export function inspectGrate(state) {
  return result(state, false,
    'A cold draught sighs up from below. Not an exit \u2014 the door is the way out.', 'click');
}

// --- clock chain ---------------------------------------------------------------

export function openClockPanel(state) {
  state.panel = 'clock';
  return result(state, true,
    state.clockCompartmentOpen
      ? 'The clock ticks at midnight, compartment open, silver taken.'
      : `The pendulum clock stopped at ${clockFaceText(state)}. ${clockFeedback(state)}`, 'click');
}

export function adjustClock(state, hand, step) {
  if (state.clockCompartmentOpen)
    return result(state, false, 'The clock keeps midnight now. Nothing more to set.', 'click');
  const landed = moveClockHand(state, hand, step);
  if (landed) {
    state.clockCompartmentOpen = true;
    give(state, 'silver-key');
    recordClue(state, 'Clock at 12:00: a compartment springs open \u2014 the SILVER WINDING KEY.');
    return result(state, true,
      'Both hands kiss the meridian \u2014 CLICK. A compartment springs open: the SILVER WINDING KEY!',
      'unlock');
  }
  return result(state, true,
    `Clock hands: ${clockFaceText(state)}. ${clockFeedback(state)}`, 'beep');
}

// --- LOCK 2: keypad safe -------------------------------------------------------

export function openKeypad(state) {
  if (state.safeOpen)
    return result(state, false, 'The safe stands open; the crank gear is yours already.', 'click');
  state.panel = 'keypad';
  return result(state, true,
    state.muralRead
      ? 'The keypad waits. The mural said 4 \u00b7 7 \u00b7 2 \u00b7 9.'
      : 'Four digits. Somewhere in this room, the wall remembers them.', 'click');
}

export function pressKeypadDigit(state, digit) {
  if (state.safeOpen || state.keypadEntry.length >= 4)
    return result(state, false, 'The keypad ignores you.', 'deny');
  state.keypadEntry += String(digit);
  if (state.keypadEntry.length < 4)
    return result(state, true, `Keypad: ${state.keypadEntry.padEnd(4, '\u00b7')}`, 'beep');
  if (state.keypadEntry === SAFE_CODE) {
    state.safeOpen = true;
    state.keypadEntry = '';
    state.panel = null;
    give(state, 'crank-gear');
    recordClue(state, 'Safe open: the CRANK GEAR. Its teeth are rusted stiff.');
    return result(state, true,
      'LOCK 2 OPEN \u2014 4729. Inside: the CRANK GEAR, rusted stiff. The dial door is next.',
      'unlock');
  }
  state.keypadEntry = '';
  state.shake = 18;
  return result(state, false, 'Wrong code \u2014 the keypad buzzes and clears. Read the mural again.', 'deny');
}

export function clearKeypad(state) {
  state.keypadEntry = '';
  return result(state, true, 'Keypad cleared.', 'beep');
}

// --- LOCK 3: dial door, then the eclipse finale --------------------------------

export function openDoorPanel(state) {
  if (state.doorOpen) return result(state, false, 'The vault door stands open to the dawn.', 'click');
  if (state.eclipseRevealed) {
    state.panel = 'eclipse';
    return result(state, true,
      'The moon rings wait behind the dial. Wind with silver, align by the chart.', 'click');
  }
  state.panel = 'dial';
  return result(state, true,
    'Three symbol rings, one crank socket. ' +
    (state.gearFitted
      ? (state.gearOiled ? 'The oiled crank is ready.' : 'The crank is fitted but rusted stiff.')
      : 'The socket is empty \u2014 something gear-shaped belongs here.'), 'click');
}

export function cycleDialRing(state, ring, step = 1) {
  const n = DIAL_SYMBOLS.length;
  state.dial[ring] = ((state.dial[ring] + step) % n + n) % n;
  return result(state, true,
    `Rings read ${state.dial.map((i) => DIAL_SYMBOLS[i]).join(' \u00b7 ')}.`, 'beep');
}

export function dialIsCorrect(state) {
  return state.dial.every((idx, ring) => DIAL_SYMBOLS[idx] === DIAL_ANSWER[ring]);
}

export function fitCrankGear(state) {
  if (state.gearFitted) return result(state, false, 'The crank gear is already fitted.', 'click');
  if (!hasItem(state, 'crank-gear'))
    return result(state, false, 'The socket is empty. The crank gear must be locked away somewhere.', 'deny');
  if (state.selected !== 'crank-gear')
    return result(state, false, 'Select the Crank Gear, then fit it into the socket.', 'deny');
  state.gearFitted = true;
  recordClue(state, 'Crank gear fitted \u2014 but rust locks its teeth. It needs oil.');
  return result(state, true,
    'The crank gear seats with a clunk \u2014 then refuses to turn. Rust. It needs oil.', 'clunk');
}

export function oilCrankGear(state) {
  if (!state.gearFitted)
    return result(state, false, 'Oil what? Fit the crank gear into the door first.', 'deny');
  if (state.gearOiled) return result(state, false, 'The crank already turns silk-smooth.', 'click');
  if (!hasItem(state, 'oil-can'))
    return result(state, false, 'You carry no oil. Something hollow in this room might hide a can.', 'deny');
  if (state.selected !== 'oil-can')
    return result(state, false, 'Select the Oil Can, then oil the crank.', 'deny');
  state.gearOiled = true;
  recordClue(state, 'Crank oiled. The symbol rings can turn now.');
  return result(state, true, 'Oil works into the rust. The crank turns silk-smooth.', 'chime');
}

export function turnCrank(state) {
  if (!state.gearFitted)
    return result(state, false, 'There is no crank to turn \u2014 the socket is empty.', 'deny');
  if (!state.gearOiled) {
    state.shake = 12;
    return result(state, false, 'The rusted crank screeches and will not move. Oil before force.', 'deny');
  }
  state.crankTurns += 1;
  if (!dialIsCorrect(state)) {
    state.shake = 12;
    return result(state, false,
      `The crank turns, bolts grind \u2014 but ${state.dial.map((i) => DIAL_SYMBOLS[i]).join(' \u00b7 ')} is not the order. Gilt spines know.`,
      'clunk');
  }
  // The dial was only the door's first skin: the eclipse rings are behind it.
  state.dialSolved = true;
  state.eclipseRevealed = true;
  state.panel = 'eclipse';
  recordClue(state, 'MOON \u00b7 STAR \u00b7 COMET turned: behind the dial, three MOON RINGS. Silver winds them; the chart aligns them.');
  return result(state, true,
    'MOON \u00b7 STAR \u00b7 COMET \u2014 bolts slide, the dial swings aside\u2026 and three MOON RINGS wait behind it. The eclipse finale!',
    'door');
}

export function windMoonRings(state) {
  if (!state.eclipseRevealed)
    return result(state, false, 'No moon rings are showing yet. The dial comes first.', 'deny');
  if (state.ringsWound) return result(state, false, 'The rings are already wound taut.', 'click');
  if (!hasItem(state, 'silver-key'))
    return result(state, false,
      'The rings are slack and keyless. Silver winds them \u2014 the clock gives it up at 12:00.', 'deny');
  if (state.selected !== 'silver-key')
    return result(state, false, 'Select the Silver Winding Key, then wind the rings.', 'deny');
  state.ringsWound = true;
  recordClue(state, 'Moon rings wound with the silver key. Now align them by the chart.');
  return result(state, true,
    'The silver key turns, ratchets sing, and the three moon rings come alive.', 'unlock');
}

export function rotateRing(state, ring, step = 1) {
  if (!state.eclipseRevealed)
    return result(state, false, 'No moon rings are showing yet.', 'deny');
  if (!state.ringsWound)
    return result(state, false,
      'The rings flop slack. Wind them with the SILVER KEY first (clock, 12:00).', 'deny');
  rotateMoonRing(state, ring, step);
  return result(state, true, `Moon rings: ${ringsText(state)} (outer \u00b7 middle \u00b7 inner).`, 'beep');
}

export function alignEclipse(state) {
  if (!state.eclipseRevealed)
    return result(state, false, 'No moon rings are showing yet. The dial comes first.', 'deny');
  if (!state.ringsWound)
    return result(state, false, 'Slack rings cannot align. Wind them with the SILVER KEY.', 'deny');
  if (!state.chartFound || !hasItem(state, 'eclipse-chart'))
    return result(state, false,
      'The mechanism refuses guessing: no ECLIPSE CHART, no alignment. A star token opens the orrery.', 'deny');
  if (state.selected !== 'eclipse-chart')
    return result(state, false,
      'Hold the ECLIPSE CHART up to the rings (select it), then align. Understanding, not force.', 'deny');
  state.alignAttempts += 1;
  const test = testEclipseAlignment(state);
  if (!test.aligned) {
    state.shake = 18;
    const names = ['outer', 'middle', 'inner'];
    return result(state, false,
      `The rings shudder and the ${names[test.resetRing]} ring spins back to NEW. Read the chart: CRESCENT \u00b7 FULL \u00b7 HALF.`,
      'deny');
  }
  state.doorOpen = true;
  state.won = true;
  state.panel = null;
  recordClue(state, 'CRESCENT \u00b7 FULL \u00b7 HALF. The eclipse aligns and the vault opens to dawn.');
  return result(state, true,
    'CRESCENT \u00b7 FULL \u00b7 HALF \u2014 the moons align, light bends, and the great door swings open. YOU ESCAPED.',
    'eclipse');
}

export function endingFor(state) {
  return gradeEnding({
    mode: state.mode,
    hintsUsed: state.hintsUsed,
    elapsedSeconds: state.elapsedSeconds + state.penaltySeconds,
    timeLeftSeconds: state.timeLeftSeconds - state.penaltySeconds,
  });
}

// --- dispatch ------------------------------------------------------------------

const HOTSPOT_ACTIONS = {
  rug: liftRugCorner,
  drawer: tryDeskDrawer,
  'desk-top': searchDeskTop,
  bookshelf: searchBookshelf,
  mural: readMural,
  telescope: lookThroughTelescope,
  globe: spinGlobe,
  candles: lightCandles,
  clock: openClockPanel,
  orrery: openOrrery,
  armchair: searchArmchair,
  'chart-wall': inspectChartWall,
  astrolabe: inspectAstrolabe,
  portrait: inspectPortrait,
  fireplace: inspectFireplace,
  'coat-stand': inspectCoatStand,
  window: inspectWindow,
  lamp: inspectLamp,
  papers: inspectPapers,
  grate: inspectGrate,
  safe: openKeypad,
  door: openDoorPanel,
};

export function clickHotspot(state, id) {
  const action = HOTSPOT_ACTIONS[id];
  if (!action) return result(state, false, 'Nothing there.', 'click');
  // Holding the right item and clicking its target does the verb directly.
  if (id === 'door' && state.selected === 'crank-gear' && !state.gearFitted && !state.eclipseRevealed)
    return fitCrankGear(state);
  if (id === 'door' && state.selected === 'oil-can' && state.gearFitted && !state.gearOiled)
    return oilCrankGear(state);
  if (id === 'door' && state.eclipseRevealed && state.selected === 'silver-key' && !state.ringsWound) {
    state.panel = 'eclipse';
    return windMoonRings(state);
  }
  return action(state);
}

export { MOON_PHASES, eclipseIsAligned, ringsText };
