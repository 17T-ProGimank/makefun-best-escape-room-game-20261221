// puzzle-state.js — the pure escape-room logic: three chained locks, inventory, hints.
// No canvas, no DOM: every rule lives here so tools/selftest.mjs can prove the room solvable.
// Chain: (1) brass key under the rug opens the desk drawer -> star lens + journal page.
//        (2) the star-chart mural numbers four stars along the Meridian line -> keypad code
//            opens the wall safe -> crank gear.
//        (3) three gilt book-spine symbols give the dial order; align the vault-door rings,
//            fit the crank, turn it -> escape.

export const KEYPAD_CODE = '4729';            // digits beside mural stars 1-2-3-4, in line order
export const DIAL_SYMBOLS = ['MOON', 'KEY', 'STAR', 'EYE', 'COMET', 'WAVE'];
export const DIAL_TARGET = [0, 2, 4];         // MOON - STAR - COMET, left to right (gilt spines)
export const ITEMS = {
  'brass-key':  { name: 'Brass Key',   blurb: 'Warm from the rug. Fits a small drawer lock.' },
  'star-lens':  { name: 'Star Lens',   blurb: 'Ground glass. The mural sharpens through it.' },
  'journal':    { name: 'Journal Page', blurb: '"Follow the Meridian line, star by star."' },
  'crank-gear': { name: 'Crank Gear',  blurb: 'Heavy brass crank. The vault door wants this.' },
};
export const HINTS = [
  ['Something small glints where feet wear the rug thin.',
   'Four mural stars are numbered. Read their digits in line order.',
   'Three gilt spines on the shelf carry symbols. Match the door rings to them.'],
  ['Lift the rug corner by the desk: a brass key hides there.',
   'The Meridian line runs 4 - 7 - 2 - 9. Type it on the safe keypad.',
   'Align MOON, STAR, COMET, then fit the crank gear and turn it.'],
  ['Click the rug, take the key, select it, click the desk drawer.',
   'Keypad code is exactly 4729, then press ENTER.',
   'Click each dial ring until MOON / STAR / COMET sit at the top, use the crank.'],
];

export function newGame(seed = 1) {
  return {
    seed, screen: 'title',            // title | play | victory
    panel: null,                      // null | keypad | dial | journal | chart | books | help
    inventory: [], selected: null,
    foundKey: false, drawerOpen: false, safeOpen: false, dialAligned: false, escaped: false,
    searched: {},                     // rug / plant / desk flavour searches
    keypadEntry: '', keypadError: 0,
    dial: [3, 5, 1],                  // ring positions, deliberately scrambled
    crankFitted: false,
    hintsUsed: 0, hintLevel: [0, 0, 0],
    startedAt: 0, elapsed: 0, penalty: 0,
    message: 'The vault door sealed at midnight. Three locks. One room. Find a way out.',
    log: ['Midnight. The Meridian Vault seals itself until dawn — unless you open it.'],
  };
}

export function locksOpen(s) {
  return (s.drawerOpen ? 1 : 0) + (s.safeOpen ? 1 : 0) + (s.escaped ? 1 : 0);
}
export function currentLock(s) {
  if (!s.drawerOpen) return 0;
  if (!s.safeOpen) return 1;
  return 2;
}
export function objective(s) {
  if (s.escaped) return 'You are out. Dawn over the observatory roof.';
  if (!s.foundKey) return 'LOCK 1 · Search the room for a way into the desk drawer.';
  if (!s.drawerOpen) return 'LOCK 1 · Use the brass key on the desk drawer.';
  if (!s.safeOpen) return 'LOCK 2 · Read the star-chart mural, then crack the safe keypad.';
  if (!s.dialAligned) return 'LOCK 3 · Match the vault-door dial rings to the gilt book spines.';
  if (!s.crankFitted) return 'LOCK 3 · Fit the crank gear into the vault door.';
  return 'LOCK 3 · Turn the crank and walk out.';
}
function say(s, text) { s.message = text; s.log.unshift(text); s.log = s.log.slice(0, 4); return text; }
function give(s, id) { if (!s.inventory.includes(id)) s.inventory.push(id); }

export function searchSpot(s, spot) {
  if (spot === 'rug') {
    if (s.foundKey) return say(s, 'Only dust under the rug now.');
    s.foundKey = true; give(s, 'brass-key');
    return say(s, 'Under the rug corner: a BRASS KEY. Lock 1 just got closer.');
  }
  if (spot === 'plant') { s.searched.plant = true; return say(s, 'Moonfern leaves, damp soil, no key. A silver moth sleeps here.'); }
  if (spot === 'telescope') return say(s, 'Through the telescope: the same four bright stars as the mural, in a line.');
  if (spot === 'clock') return say(s, 'The grandfather clock ticks toward dawn. No hands to move — it is honest.');
  if (spot === 'window') return say(s, 'Moonlight, rooftops, a long drop. The door is the only way out.');
  if (spot === 'desk') return say(s, 'Star atlases, cold tea, a locked drawer with a brass keyhole.');
  return say(s, 'Nothing but dust and old starlight.');
}

export function useDrawer(s) {
  if (s.drawerOpen) return say(s, 'The drawer holds atlases and the empty lens case.');
  if (s.selected !== 'brass-key') return say(s, 'LOCK 1 · A brass keyhole. Select a key from your inventory first.');
  s.drawerOpen = true; give(s, 'star-lens'); give(s, 'journal'); s.selected = 'journal';
  return say(s, 'CLUNK — LOCK 1 OPEN. Inside: a STAR LENS and a JOURNAL PAGE.');
}

export function pressKeypad(s, key) {
  if (s.safeOpen) return say(s, 'The safe stands open and empty.');
  if (key === 'CLEAR') { s.keypadEntry = ''; return say(s, 'Keypad cleared.'); }
  if (key === 'ENTER') {
    if (s.keypadEntry === KEYPAD_CODE) {
      s.safeOpen = true; give(s, 'crank-gear'); s.selected = 'crank-gear'; s.keypadEntry = '';
      return say(s, 'BEEP-BEEP-CLUNK — LOCK 2 OPEN. The safe holds a CRANK GEAR.');
    }
    s.keypadError++; s.keypadEntry = '';
    return say(s, 'Wrong code — the keypad buzzes red. The mural knows the order.');
  }
  if (/^[0-9]$/.test(key) && s.keypadEntry.length < 4) s.keypadEntry += key;
  return s.message;
}

export function turnDial(s, ring) {
  if (s.escaped) return say(s, 'The door already stands open.');
  s.dial[ring] = (s.dial[ring] + 1) % DIAL_SYMBOLS.length;
  s.dialAligned = s.dial.every((v, i) => v === DIAL_TARGET[i]);
  if (s.dialAligned) return say(s, 'MOON · STAR · COMET — the rings sing and settle. Now the crank.');
  return say(s, `Ring ${ring + 1} turns to ${DIAL_SYMBOLS[s.dial[ring]]}.`);
}

export function useCrank(s) {
  if (!s.dialAligned) return say(s, 'The crank socket is locked until the three rings align.');
  if (!s.inventory.includes('crank-gear')) return say(s, 'An empty crank socket. Something heavy belongs here.');
  if (s.selected !== 'crank-gear' && !s.crankFitted) return say(s, 'Select the crank gear, then click the socket.');
  if (!s.crankFitted) { s.crankFitted = true; return say(s, 'The crank gear seats with a brass thunk. Turn it.'); }
  s.escaped = true; s.screen = 'victory';
  return say(s, 'LOCK 3 OPEN — moonlight floods in. You escaped the Meridian Vault!');
}

export function useHint(s) {
  const lock = currentLock(s);
  const level = Math.min(2, s.hintLevel[lock]);
  s.hintLevel[lock] = Math.min(3, s.hintLevel[lock] + 1);
  s.hintsUsed++; s.penalty += 30;
  return say(s, `HINT (+30s): ${HINTS[level][lock]}`);
}

export function starRating(s) {
  const total = s.elapsed + s.penalty;
  if (total <= 240 && s.hintsUsed === 0) return 3;
  if (total <= 480) return 2;
  return 1;
}
export function fmtTime(sec) {
  const m = Math.floor(sec / 60), r = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}
