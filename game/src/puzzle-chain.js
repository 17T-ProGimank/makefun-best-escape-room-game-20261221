// puzzle-chain.js — the pure puzzle state of Meridian Vault (round 2).
// No DOM, no canvas, no timers: every rule of the three-lock chain lives here so
// tools/selftest.mjs can play the whole escape in Node and prove the gating.
//
// The chain, in one room:
//   LOCK 1  brass key under the rug corner -> desk drawer -> star lens + journal page
//   LOCK 2  star lens reads the mural numbers 4·7·2·9 -> keypad safe -> crank gear
//   LOCK 3  gilt spines spell MOON·STAR·COMET, crank gear fits the socket but is
//           rusted, oil can (globe compartment) frees it -> dial door -> dawn
// Side depth: matchbox lights the candles, candlelight reveals hidden ink on the
// journal page, the telescope shows the comet, the gilt bookmark confirms the
// dial order, and a three-step hint ladder (+30s each) backs every lock.

export const SAFE_CODE = '4729';
export const DIAL_SYMBOLS = ['MOON', 'STAR', 'COMET', 'EYE', 'WAVE', 'KEY'];
export const DIAL_ANSWER = ['MOON', 'STAR', 'COMET'];
export const HINT_PENALTY_SECONDS = 30;

export const ITEMS = {
  'brass-key':     { name: 'Brass Key',     blurb: 'Warm from under the rug. It fits the desk drawer.' },
  'star-lens':     { name: 'Star Lens',     blurb: 'Ground glass that makes faint ink flare gold.' },
  'journal-page':  { name: 'Journal Page',  blurb: 'The astronomer\u2019s last page. Something is hidden in it.' },
  'matchbox':      { name: 'Matchbox',      blurb: 'Three dry matches. The candles are waiting.' },
  'oil-can':       { name: 'Oil Can',       blurb: 'Machine oil, hidden inside the globe.' },
  'gilt-bookmark': { name: 'Gilt Bookmark', blurb: 'Stamped: MOON \u00b7 STAR \u00b7 COMET \u2014 the order the gilt spines keep.' },
  'crank-gear':    { name: 'Crank Gear',    blurb: 'The vault door\u2019s missing crank. Its teeth are rusted stiff.' },
};
export const ITEM_ORDER = Object.keys(ITEMS);

// Fourteen clickable hotspots in the single room, in hit-test priority order.
export const HOTSPOTS = [
  { id: 'rug',       label: 'Rug corner',        hint: 'The corner is curled, as if lifted often.' },
  { id: 'drawer',    label: 'Desk drawer \u00b7 LOCK 1', hint: 'A brass lock, polished by thumbs.' },
  { id: 'matchbox',  label: 'Desk top',          hint: 'Papers, an inkwell, a matchbox.' },
  { id: 'bookshelf', label: 'Gilt-spine books',  hint: 'Three spines are gilded: moon, star, comet.' },
  { id: 'mural',     label: 'Star-chart mural',  hint: 'The Meridian Line, painted in plain sight.' },
  { id: 'telescope', label: 'Telescope',         hint: 'Still aimed at tonight\u2019s comet.' },
  { id: 'globe',     label: 'Globe',             hint: 'It spins too freely \u2014 hollow?' },
  { id: 'candles',   label: 'Candles',           hint: 'Two tall candles, unlit.' },
  { id: 'clock',     label: 'Grandfather clock', hint: 'Stopped at midnight. The pendulum still sways.' },
  { id: 'window',    label: 'Moon window',       hint: 'Moonlight pools on the floorboards.' },
  { id: 'lamp',      label: 'Desk lamp',         hint: 'A green banker\u2019s lamp, warm and steady.' },
  { id: 'papers',    label: 'Star papers',       hint: 'Orbit tables, coffee rings, one circled date.' },
  { id: 'safe',      label: 'Keypad safe \u00b7 LOCK 2', hint: 'Four digits. The mural must know them.' },
  { id: 'door',      label: 'Dial vault door \u00b7 LOCK 3', hint: 'Three symbol rings and an empty crank socket.' },
];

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
    'The door wants three symbols, a crank, and a little mercy for rust.',
    'Gilt book spines give the symbol order. The crank gear is in the safe; oil hides in the globe.',
    'Set MOON \u00b7 STAR \u00b7 COMET, fit the CRANK GEAR, oil it with the OIL CAN, then turn the crank.',
  ],
};

export function createVaultState() {
  return {
    inventory: [],            // item ids, in pickup order
    selected: null,           // item id the player is "holding"
    rugLifted: false,
    drawerOpen: false,        // LOCK 1
    muralRead: false,         // numbers seen through the lens
    candlesLit: false,
    hiddenInkRead: false,
    telescopeSeen: false,
    globeOpen: false,
    bookmarkFound: false,
    safeOpen: false,          // LOCK 2
    gearFitted: false,
    gearOiled: false,
    dial: [0, 0, 0],          // indices into DIAL_SYMBOLS; starts MOON·MOON·MOON
    keypadEntry: '',
    keypadShake: 0,           // frames of wrong-code feedback left
    doorOpen: false,          // LOCK 3
    won: false,
    hintsUsed: 0,
    hintLevel: { 1: 0, 2: 0, 3: 0 },
    penaltySeconds: 0,
    journal: [],              // clue entries, in discovery order
    log: ['The vault door clicks shut behind you. Three locks stand between you and dawn.'],
    panel: null,              // 'keypad' | 'dial' | 'telescope' | 'journal' | 'help' | null
    crankTurns: 0,
  };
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
  if (!state.gearFitted)
    return 'LOCK 3 \u00b7 Fit the Crank Gear into the vault door socket.';
  if (!state.gearOiled)
    return 'LOCK 3 \u00b7 The crank is rusted stiff \u2014 it needs oil.';
  return 'LOCK 3 \u00b7 Set MOON \u00b7 STAR \u00b7 COMET on the rings and turn the crank.';
}

function note(state, entry) {
  if (!state.journal.includes(entry)) state.journal.push(entry);
}

function give(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
  state.selected = id;
}

// Every action returns { ok, message, sound } and appends to the log.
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

// --- hotspot actions -------------------------------------------------------

export function liftRugCorner(state) {
  if (state.rugLifted) return result(state, false, 'Only dust under the rug now.', 'click');
  state.rugLifted = true;
  give(state, 'brass-key');
  note(state, 'Under the rug corner: a BRASS KEY.');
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
  note(state, 'Drawer: STAR LENS + JOURNAL PAGE. \u201cThe wall remembers the numbers.\u201d');
  return result(state, true,
    'LOCK 1 OPEN \u2014 star lens and journal page found. Now read the star-chart mural.',
    'unlock');
}

export function takeMatchbox(state) {
  if (hasItem(state, 'matchbox'))
    return result(state, false, 'Orbit tables and a cold inkwell. Nothing else to take.', 'click');
  give(state, 'matchbox');
  note(state, 'Desk top: a MATCHBOX. The candles could use it.');
  return result(state, true, 'Taken: MATCHBOX. The two tall candles are unlit.', 'pickup');
}

export function searchBookshelf(state) {
  if (!state.bookmarkFound) {
    state.bookmarkFound = true;
    give(state, 'gilt-bookmark');
    note(state, 'Gilt spines, left to right: MOON \u00b7 STAR \u00b7 COMET. A bookmark confirms it.');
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
        'Faint stars, no numbers. Select the Star Lens, then look again.', 'deny');
    return result(state, false,
      'The Meridian Line: four bright stars, but any numbers are too faint to read.', 'click');
  }
  if (!state.muralRead) {
    state.muralRead = true;
    note(state, 'Through the lens, the Meridian Line reads 4 \u00b7 7 \u00b7 2 \u00b7 9, west to east.');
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
    note(state, 'Telescope: tonight\u2019s comet wears a tail like a brushstroke. COMET is real.');
    return result(state, true, 'The telescope shows tonight\u2019s comet, tail streaming gold.', 'chime');
  }
  return result(state, true, 'The comet hangs exactly where the chart promised.', 'click');
}

export function spinGlobe(state) {
  if (state.globeOpen)
    return result(state, false, 'The globe\u2019s hollow hemisphere is empty now.', 'click');
  state.globeOpen = true;
  give(state, 'oil-can');
  note(state, 'The globe is hollow: an OIL CAN was hidden inside.');
  return result(state, true,
    'The globe spins, clicks, and splits along its equator: an OIL CAN inside.', 'pickup');
}

export function lightCandles(state) {
  if (state.candlesLit) {
    if (hasItem(state, 'journal-page') && !state.hiddenInkRead) {
      state.hiddenInkRead = true;
      note(state, 'Candlelight on the journal page: hidden ink \u2014 \u201cRings turn moon, star, comet. Oil before force.\u201d');
      return result(state, true,
        'Candlelight wakes hidden ink on the journal page: \u201cRings turn moon, star, comet. Oil before force.\u201d',
        'chime');
    }
    return result(state, false, 'The candles burn steady, gilding the desk.', 'click');
  }
  if (state.selected !== 'matchbox') {
    if (hasItem(state, 'matchbox'))
      return result(state, false, 'Select the Matchbox, then click the candles.', 'deny');
    return result(state, false, 'Unlit candles. You would need matches \u2014 check the desk top.', 'deny');
  }
  state.candlesLit = true;
  note(state, 'Candles lit. Warm light pools over the desk.');
  if (hasItem(state, 'journal-page')) {
    state.hiddenInkRead = true;
    note(state, 'Candlelight on the journal page: hidden ink \u2014 \u201cRings turn moon, star, comet. Oil before force.\u201d');
    return result(state, true,
      'Candles lit \u2014 and their light wakes hidden ink on the journal page: \u201cRings turn moon, star, comet. Oil before force.\u201d',
      'chime');
  }
  return result(state, true, 'Candles lit. The room breathes warmer.', 'pickup');
}

export function inspectClock(state) {
  return result(state, false,
    'Stopped at midnight, pendulum swaying on stored momentum. No keyhole, no clue \u2014 just time.', 'click');
}

export function inspectWindow(state) {
  return result(state, false,
    'Moonlight through arched glass. The roof beyond is where dawn will find you.', 'click');
}

export function inspectLamp(state) {
  return result(state, false, 'The banker\u2019s lamp hums green-gold over the star papers.', 'click');
}

export function inspectPapers(state) {
  note(state, 'Star papers: one date circled \u2014 tonight. The comet\u2019s perihelion.');
  return result(state, false,
    'Orbit tables. Tonight\u2019s date is circled three times: the comet\u2019s perihelion.', 'click');
}

// --- LOCK 2: keypad safe ---------------------------------------------------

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
    note(state, 'Safe open: the CRANK GEAR. Its teeth are rusted stiff.');
    return result(state, true,
      'LOCK 2 OPEN \u2014 4729. Inside: the CRANK GEAR, rusted stiff. The dial door is next.',
      'unlock');
  }
  state.keypadEntry = '';
  state.keypadShake = 18;
  return result(state, false, 'Wrong code \u2014 the keypad buzzes and clears. Read the mural again.', 'deny');
}

export function clearKeypad(state) {
  state.keypadEntry = '';
  return result(state, true, 'Keypad cleared.', 'beep');
}

// --- LOCK 3: dial door -----------------------------------------------------

export function openDialDoor(state) {
  if (state.doorOpen) return result(state, false, 'The vault door stands open to the dawn.', 'click');
  state.panel = 'dial';
  return result(state, true,
    'Three rings, one crank socket. ' +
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
  note(state, 'Crank gear fitted \u2014 but rust locks its teeth. It needs oil.');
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
  note(state, 'Crank oiled. The rings can turn now.');
  return result(state, true, 'Oil works into the rust. The crank turns silk-smooth.', 'chime');
}

export function turnCrank(state) {
  if (!state.gearFitted)
    return result(state, false, 'There is no crank to turn \u2014 the socket is empty.', 'deny');
  if (!state.gearOiled) {
    state.keypadShake = 12;
    return result(state, false, 'The rusted crank screeches and will not move. Oil before force.', 'deny');
  }
  state.crankTurns += 1;
  if (!dialIsCorrect(state)) {
    state.keypadShake = 12;
    return result(state, false,
      `The crank turns, bolts grind \u2014 but ${state.dial.map((i) => DIAL_SYMBOLS[i]).join(' \u00b7 ')} is not the order. Gilt spines know.`,
      'clunk');
  }
  state.doorOpen = true;
  state.won = true;
  state.panel = null;
  note(state, 'MOON \u00b7 STAR \u00b7 COMET. The vault opens to dawn.');
  return result(state, true,
    'MOON \u00b7 STAR \u00b7 COMET \u2014 bolts slide, the great door swings, and dawn pours in. YOU ESCAPED.',
    'door');
}

// --- hints, scoring, dispatch ----------------------------------------------

export function takeHint(state) {
  const lock = currentLock(state);
  const level = Math.min(state.hintLevel[lock], HINT_LADDERS[lock].length - 1);
  const text = HINT_LADDERS[lock][level];
  state.hintLevel[lock] = Math.min(level + 1, HINT_LADDERS[lock].length - 1);
  state.hintsUsed += 1;
  state.penaltySeconds += HINT_PENALTY_SECONDS;
  return result(state, true, `HINT (LOCK ${lock}, +${HINT_PENALTY_SECONDS}s): ${text}`, 'beep');
}

export function starRating(totalSeconds, hintsUsed) {
  if (totalSeconds <= 240 && hintsUsed === 0) return 3;
  if (totalSeconds <= 420 && hintsUsed <= 2) return 2;
  return 1;
}

export function endingText(state) {
  return state.hintsUsed === 0
    ? 'No hints, no mercy asked of the room. The astronomer would have nodded once, impressed.'
    : 'The room helped, a little. Dawn does not care how you got out \u2014 only that you did.';
}

const HOTSPOT_ACTIONS = {
  rug: liftRugCorner,
  drawer: tryDeskDrawer,
  matchbox: takeMatchbox,
  bookshelf: searchBookshelf,
  mural: readMural,
  telescope: lookThroughTelescope,
  globe: spinGlobe,
  candles: lightCandles,
  clock: inspectClock,
  window: inspectWindow,
  lamp: inspectLamp,
  papers: inspectPapers,
  safe: openKeypad,
  door: openDialDoor,
};

export function clickHotspot(state, id) {
  const action = HOTSPOT_ACTIONS[id];
  if (!action) return result(state, false, 'Nothing there.', 'click');
  // Holding the gear or the oil and clicking the door does the fitting/oiling
  // directly, so the inventory verb always works where a player expects it.
  if (id === 'door' && state.selected === 'crank-gear' && !state.gearFitted)
    return fitCrankGear(state);
  if (id === 'door' && state.selected === 'oil-can' && state.gearFitted && !state.gearOiled)
    return oilCrankGear(state);
  return action(state);
}
