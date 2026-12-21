// shot-staging.js — deterministic ?shot= scenes for screenshots: real game state, arranged
// mid-story and frozen, so each render shows the complete game (room, locks, clue, inventory).
export function applyShot(s, name) {
  if (!name) return null;
  s.screen = 'play';
  if (name === 'room') {
    Object.assign(s, { foundKey: true, drawerOpen: true, elapsed: 214, selected: 'journal',
      inventory: ['brass-key', 'star-lens', 'journal'],
      message: 'LOCK 1 OPEN — star lens and journal found. Now read the star-chart mural: four numbered stars.',
      log: ['CLUNK — LOCK 1 OPEN. Inside: a STAR LENS and a JOURNAL PAGE.', 'Under the rug corner: a BRASS KEY.'] });
    return 'chart';
  }
  if (name === 'keypad') {
    Object.assign(s, { foundKey: true, drawerOpen: true, elapsed: 326, panel: 'keypad', keypadEntry: '47',
      selected: 'star-lens', inventory: ['brass-key', 'star-lens', 'journal'],
      message: 'The mural numbers its stars 4 · 7 · 2 · 9 along the Meridian line. Type the code.',
      log: ['Through the star lens the mural digits are crisp.'] });
    return null;
  }
  if (name === 'dial') {
    Object.assign(s, { foundKey: true, drawerOpen: true, safeOpen: true, elapsed: 512, panel: 'dial',
      dial: [0, 2, 1], selected: 'crank-gear',
      inventory: ['brass-key', 'star-lens', 'journal', 'crank-gear'],
      message: 'MOON and STAR sit under their markers. One ring to go — the gilt spines said COMET.',
      log: ['BEEP-BEEP-CLUNK — LOCK 2 OPEN. The safe holds a CRANK GEAR.'] });
    return null;
  }
  if (name === 'victory') {
    Object.assign(s, { foundKey: true, drawerOpen: true, safeOpen: true, dialAligned: true,
      crankFitted: true, escaped: true, screen: 'victory', elapsed: 402, penalty: 30, hintsUsed: 1,
      dial: [0, 2, 4], selected: 'crank-gear',
      inventory: ['brass-key', 'star-lens', 'journal', 'crank-gear'],
      message: 'LOCK 3 OPEN — moonlight floods in. You escaped the Meridian Vault!',
      log: ['MOON · STAR · COMET — the rings sing and settle.'] });
    return null;
  }
  if (name === 'title') { s.screen = 'title'; return null; }
  return null;
}
