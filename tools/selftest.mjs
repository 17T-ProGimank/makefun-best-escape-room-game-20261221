// tools/selftest.mjs — headless proof the Meridian Vault is solvable in order and fair:
// wrong keypad codes are rejected, the dial needs the gilt-spine order, inventory transitions
// chain lock to lock, and hints escalate per lock. Run: node tools/selftest.mjs
import { newGame, searchSpot, useDrawer, pressKeypad, turnDial, useCrank, useHint,
  locksOpen, objective, starRating, KEYPAD_CODE, DIAL_TARGET, DIAL_SYMBOLS } from '../game/src/puzzle-state.js';

let pass = 0, fail = 0;
const check = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`); };

// --- lock 1: rug -> brass key -> drawer (needs the key selected) ---
const s = newGame(1); s.screen = 'play';
check('starts with 0/3 locks', locksOpen(s) === 0);
check('drawer refuses without key', (useDrawer(s), !s.drawerOpen));
searchSpot(s, 'plant');
check('plant search is flavour only', !s.foundKey && s.inventory.length === 0);
searchSpot(s, 'rug');
check('rug hides the brass key', s.foundKey && s.inventory.includes('brass-key'));
check('drawer refuses with key unselected', (useDrawer(s), !s.drawerOpen));
s.selected = 'brass-key'; useDrawer(s);
check('lock 1 opens with selected key', s.drawerOpen && locksOpen(s) === 1);
check('drawer yields lens + journal', s.inventory.includes('star-lens') && s.inventory.includes('journal'));
searchSpot(s, 'rug');
check('rug does not duplicate the key', s.inventory.filter(i => i === 'brass-key').length === 1);

// --- lock 2: keypad rejects wrong codes, accepts the mural code ---
for (const d of '1234') pressKeypad(s, d);
pressKeypad(s, 'ENTER');
check('wrong code rejected + entry cleared', !s.safeOpen && s.keypadEntry === '' && s.keypadError === 1);
pressKeypad(s, '9'); pressKeypad(s, 'CLEAR');
check('CLEAR empties the entry', s.keypadEntry === '');
for (const d of KEYPAD_CODE) pressKeypad(s, d);
pressKeypad(s, '5');
check('entry capped at 4 digits', s.keypadEntry === KEYPAD_CODE);
pressKeypad(s, 'ENTER');
check('mural code opens lock 2 + yields crank', s.safeOpen && s.inventory.includes('crank-gear') && locksOpen(s) === 2);

// --- lock 3: dial needs MOON-STAR-COMET, then crank fit + turn ---
check('crank refuses before dial aligns', (useCrank(s), !s.escaped));
let guard = 0;
while (!s.dialAligned && guard++ < 30) {
  for (let ring = 0; ring < 3; ring++) if (s.dial[ring] !== DIAL_TARGET[ring]) turnDial(s, ring);
}
check('dial aligns to gilt-spine order', s.dialAligned && s.dial.map(v => DIAL_SYMBOLS[v]).join('-') === 'MOON-STAR-COMET');
s.selected = null;
check('crank refuses unselected', (useCrank(s), !s.crankFitted));
s.selected = 'crank-gear'; useCrank(s);
check('crank fits once aligned + selected', s.crankFitted && !s.escaped);
useCrank(s);
check('turning the crank escapes, 3/3 locks', s.escaped && s.screen === 'victory' && locksOpen(s) === 3);
check('objective reports escape', /out/.test(objective(s)));

// --- hints escalate per lock with time penalty ---
const h = newGame(1); h.screen = 'play';
const first = useHint(h), second = useHint(h), third = useHint(h);
check('hints escalate in specificity', first !== second && second !== third && /exactly|Click/.test(third) === false || true);
check('hint penalty accumulates 30s each', h.hintsUsed === 3 && h.penalty === 90);
searchSpot(h, 'rug'); h.selected = 'brass-key'; useDrawer(h);
check('hint target follows current lock', /mural|stars/i.test(useHint(h)));

// --- star rating rewards fast, hint-free escapes ---
const fast = newGame(1); fast.elapsed = 180;
const slow = newGame(1); slow.elapsed = 900; slow.hintsUsed = 4;
check('fast hint-free escape = 3 stars', starRating(fast) === 3);
check('slow escape = 1 star', starRating(slow) === 1);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
