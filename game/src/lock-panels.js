// lock-panels.js — the close-up panels of Meridian Vault: LOCK 2 keypad with
// its mural-clue inset, LOCK 3 dial door with its gilt-spine inset, the
// telescope view, the clue journal, help, and the dawn victory card.
// Each draw function also returns its clickable buttons for main.js.

import {
  INK, GOLD, fillRounded, verticalGradient, drawText, radialGlow, seededRandom,
} from './particles-and-light.js';
import { DIAL_SYMBOLS, endingText, starRating } from './puzzle-chain.js';
import { drawSymbol } from './room-scene.js';
import { drawItemIcon, formatClock, wrapText } from './inventory-hud.js';

function panelShell(ctx, x, y, w, h, title, subtitle) {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 16, 22, 0.62)';
  ctx.fillRect(0, 118, 1280, 478);
  ctx.restore();
  fillRounded(ctx, x, y, w, h, 18,
    verticalGradient(ctx, y, y + h, [[0, '#14333f'], [1, '#0b232d']]), GOLD, 3);
  fillRounded(ctx, x + 10, y + 10, w - 20, h - 20, 13, null, 'rgba(232,184,75,0.35)', 1.5);
  drawText(ctx, title, x + w / 2, y + 38, {
    font: '700 27px Georgia, serif', color: '#ffe9b0', align: 'center', shadow: true,
  });
  if (subtitle) {
    drawText(ctx, subtitle, x + w / 2, y + 66, {
      font: 'italic 600 15.5px Georgia, serif', color: '#b9cdd4', align: 'center',
    });
  }
}

function panelButton(ctx, button, hoverId, opts = {}) {
  const hovered = hoverId === `panel:${button.id}`;
  fillRounded(ctx, button.x, button.y, button.w, button.h, 11,
    opts.fill || (hovered ? '#2c5a68' : '#1a4250'),
    opts.stroke || (hovered ? '#ffd76a' : GOLD),
    hovered ? 3 : 2);
  drawText(ctx, button.label, button.x + button.w / 2, button.y + button.h / 2 + 1, {
    font: opts.font || '700 18px Georgia, serif',
    color: opts.color || '#ffe9b0', align: 'center',
  });
  return button;
}

function closeButton(ctx, x, y, hoverId) {
  return panelButton(ctx,
    { id: 'close', label: '\u2715 CLOSE', x, y, w: 118, h: 40 }, hoverId,
    { font: '700 15px Georgia, serif' });
}

// --- LOCK 2: keypad safe ---------------------------------------------------

export function drawKeypadPanel(ctx, state, t, hoverId) {
  const x = 330;
  const y = 134;
  const w = 620;
  const h = 452;
  panelShell(ctx, x, y, w, h, '\u25c6 LOCK 2 \u00b7 KEYPAD SAFE',
    'four digits \u2014 the mural remembers them');
  const buttons = [];
  // Left: mural clue inset, exactly what the lens showed.
  const ix = x + 34;
  const iy = y + 96;
  fillRounded(ctx, ix, iy, 258, 252, 12,
    verticalGradient(ctx, iy, iy + 252, [[0, '#10294e'], [1, '#0d2242']]), GOLD, 2.2);
  drawText(ctx, 'CLUE \u00b7 STAR-CHART MURAL', ix + 129, iy + 26, {
    font: '700 14.5px Georgia, serif', color: '#ffe9b0', align: 'center',
  });
  const rand = seededRandom(99);
  ctx.save();
  for (let i = 0; i < 60; i++) {
    ctx.globalAlpha = 0.3 + rand() * 0.7;
    ctx.fillStyle = '#dbe9ff';
    ctx.beginPath();
    ctx.arc(ix + 12 + rand() * 234, iy + 44 + rand() * 168, 1 + rand() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  const stars = [
    { px: ix + 46, py: iy + 176, n: '4' },
    { px: ix + 102, py: iy + 112, n: '7' },
    { px: ix + 162, py: iy + 146, n: '2' },
    { px: ix + 218, py: iy + 76, n: '9' },
  ];
  ctx.save();
  ctx.strokeStyle = 'rgba(255,215,106,0.9)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  stars.forEach((s, i) => (i === 0 ? ctx.moveTo(s.px, s.py) : ctx.lineTo(s.px, s.py)));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  for (const s of stars) {
    radialGlow(ctx, s.px, s.py, 28, 'rgba(255,215,106,0.8)', 0.8);
    drawSymbol(ctx, 'STAR', s.px, s.py, 13, '#ffe9a8');
    if (state.muralRead) {
      ctx.fillStyle = '#e8b84b';
      ctx.beginPath(); ctx.arc(s.px + 17, s.py - 17, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7a5510'; ctx.lineWidth = 2; ctx.stroke();
      drawText(ctx, s.n, s.px + 17, s.py - 16, {
        font: '700 17px Georgia, serif', color: '#2a1c05', align: 'center',
      });
    } else {
      drawText(ctx, '?', s.px + 17, s.py - 17, {
        font: '700 16px Georgia, serif', color: 'rgba(219,233,255,0.85)', align: 'center',
      });
    }
  }
  drawText(ctx, state.muralRead
    ? 'west to east:  4 \u00b7 7 \u00b7 2 \u00b7 9'
    : 'unread \u2014 find a lens first', ix + 129, iy + 228, {
    font: '700 16.5px Georgia, serif',
    color: state.muralRead ? '#ffd76a' : '#b9cdd4', align: 'center',
  });
  // Right: display + keypad grid.
  const kx = x + 330;
  const shake = state.keypadShake > 0 ? Math.sin(t * 70) * 4 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  fillRounded(ctx, kx, iy, 252, 58, 10, '#08161c', '#7fd79a', 2.2);
  const shown = (state.keypadEntry || '').padEnd(4, '\u00b7').split('').join(' ');
  drawText(ctx, shown, kx + 126, iy + 30, {
    font: '700 34px "Courier New", monospace', color: '#a8e6bb', align: 'center',
  });
  ctx.restore();
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '\u232b'];
  keys.forEach((key, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const button = {
      id: `key:${key}`, label: key,
      x: kx + col * 86, y: iy + 74 + row * 56, w: 80, h: 50,
    };
    buttons.push(panelButton(ctx, button, hoverId, { font: '700 23px Georgia, serif' }));
  });
  drawText(ctx, 'type digits or click \u00b7 Esc closes', x + 34, y + h - 32, {
    font: 'italic 600 14px Georgia, serif', color: '#a9c6cf',
  });
  buttons.push(closeButton(ctx, x + w - 152, y + h - 56, hoverId));
  return buttons;
}

// --- LOCK 3: dial door -----------------------------------------------------

export function drawDialPanel(ctx, state, t, hoverId) {
  const x = 292;
  const y = 134;
  const w = 696;
  const h = 452;
  panelShell(ctx, x, y, w, h, '\u25c6 LOCK 3 \u00b7 DIAL VAULT DOOR',
    'three rings \u00b7 one crank \u00b7 oil before force');
  const buttons = [];
  // Left: gilt-spine clue inset.
  const ix = x + 32;
  const iy = y + 94;
  fillRounded(ctx, ix, iy, 216, 262, 12, '#1d1208', GOLD, 2.2);
  drawText(ctx, 'CLUE \u00b7 GILT SPINES', ix + 108, iy + 26, {
    font: '700 14.5px Georgia, serif', color: '#ffe9b0', align: 'center',
  });
  const spines = [
    ['MOON', '#7a2e2e'], ['STAR', '#274e6d'], ['COMET', '#2e5d43'],
  ];
  spines.forEach(([symbol, color], i) => {
    const sx = ix + 26 + i * 58;
    fillRounded(ctx, sx, iy + 48, 48, 150, 5,
      verticalGradient(ctx, iy + 48, iy + 198, [[0, '#a87e1c'], [1, '#6d5010']]), GOLD, 2.4);
    fillRounded(ctx, sx + 6, iy + 58, 36, 130, 4, color, null);
    drawSymbol(ctx, symbol, sx + 24, iy + 104, 14, '#fff0bc');
    drawText(ctx, symbol, sx + 24, iy + 160, {
      font: '700 11px Georgia, serif', color: '#ffe9b0', align: 'center',
    });
    drawText(ctx, String(i + 1), sx + 24, iy + 216, {
      font: '700 15px Georgia, serif', color: '#ffd76a', align: 'center',
    });
  });
  drawText(ctx, 'left to right, as shelved', ix + 108, iy + 240, {
    font: 'italic 600 13.5px Georgia, serif', color: '#d8c493', align: 'center',
  });
  if (state.inventory.includes('gilt-bookmark')) {
    drawText(ctx, 'bookmark confirms the order', ix + 108, iy + 284, {
      font: 'italic 700 13px Georgia, serif', color: '#ffd98a', align: 'center',
    });
  }
  // Right: three big rings with step buttons.
  const ringY = y + 196;
  state.dial.forEach((symbolIndex, ring) => {
    const cx = x + 356 + ring * 118;
    buttons.push(panelButton(ctx,
      { id: `ring-up:${ring}`, label: '\u25b2', x: cx - 30, y: ringY - 96, w: 60, h: 38 },
      hoverId, { font: '700 17px Georgia, serif' }));
    ctx.fillStyle = '#101e26';
    ctx.beginPath(); ctx.arc(cx, ringY, 50, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(232,184,75,0.35)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, ringY, 41, 0, Math.PI * 2); ctx.stroke();
    // Neighbour symbols ghosted above/below, like a real dial window.
    const prev = DIAL_SYMBOLS[(symbolIndex + DIAL_SYMBOLS.length - 1) % DIAL_SYMBOLS.length];
    const next = DIAL_SYMBOLS[(symbolIndex + 1) % DIAL_SYMBOLS.length];
    drawSymbol(ctx, prev, cx, ringY - 33, 6.5, 'rgba(185,205,212,0.38)');
    drawSymbol(ctx, next, cx, ringY + 33, 6.5, 'rgba(185,205,212,0.38)');
    drawSymbol(ctx, DIAL_SYMBOLS[symbolIndex], cx, ringY, 24, '#ffe9a8');
    drawText(ctx, DIAL_SYMBOLS[symbolIndex], cx, ringY + 70, {
      font: '700 16px Georgia, serif', color: INK, align: 'center',
    });
    buttons.push(panelButton(ctx,
      { id: `ring-down:${ring}`, label: '\u25bc', x: cx - 30, y: ringY + 84, w: 60, h: 38 },
      hoverId, { font: '700 17px Georgia, serif' }));
  });
  // Gear status + action buttons.
  const statusY = y + h - 118;
  const gearText = !state.gearFitted
    ? (state.inventory.includes('crank-gear')
      ? 'Crank gear in hand \u2014 fit it into the socket.'
      : 'Socket empty \u2014 the crank gear is locked in the safe.')
    : state.gearOiled
      ? 'Crank fitted and oiled. Set the rings, then turn.'
      : 'Crank fitted but RUSTED \u2014 it needs oil (globe?).';
  drawText(ctx, gearText, x + 468, statusY, {
    font: '700 15.5px Georgia, serif',
    color: state.gearOiled ? '#a8e6bb' : '#ffd98a', align: 'center',
  });
  const shake = state.keypadShake > 0 ? Math.sin(t * 70) * 3 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  if (!state.gearFitted && state.inventory.includes('crank-gear')) {
    buttons.push(panelButton(ctx,
      { id: 'fit-gear', label: '\u2699 FIT CRANK GEAR', x: x + 356, y: statusY + 18, w: 224, h: 48 },
      hoverId));
  } else if (state.gearFitted && !state.gearOiled) {
    buttons.push(panelButton(ctx,
      { id: 'oil-gear', label: '\u{1F6E2} OIL THE CRANK', x: x + 356, y: statusY + 18, w: 224, h: 48 },
      hoverId));
  }
  buttons.push(panelButton(ctx,
    { id: 'turn-crank', label: '\u27f3 TURN CRANK', x: x + 592 - 96, y: statusY + 18, w: 192, h: 48 },
    hoverId, {
      fill: hoverId === 'panel:turn-crank' ? '#7a5510' : '#5d430c',
      color: '#fff0bc',
    }));
  ctx.restore();
  buttons.push(closeButton(ctx, x + 32, y + h - 56, hoverId));
  return buttons;
}

// --- telescope, journal, help, victory -------------------------------------

export function drawTelescopePanel(ctx, state, t, hoverId) {
  const x = 360;
  const y = 132;
  const w = 560;
  const h = 452;
  panelShell(ctx, x, y, w, h, '\u{1F52D} THROUGH THE TELESCOPE',
    'tonight\u2019s comet, exactly where the chart promised');
  const cx = x + w / 2;
  const cy = y + 238;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, 142, 0, Math.PI * 2); ctx.clip();
  const sky = verticalGradient(ctx, cy - 142, cy + 142, [[0, '#081a36'], [1, '#1d4a72']]);
  ctx.fillStyle = sky;
  ctx.fillRect(cx - 142, cy - 142, 284, 284);
  const rand = seededRandom(4242);
  for (let i = 0; i < 110; i++) {
    ctx.globalAlpha = 0.3 + rand() * 0.7;
    ctx.fillStyle = '#eaf2ff';
    ctx.beginPath();
    ctx.arc(cx - 142 + rand() * 284, cy - 142 + rand() * 284, 0.7 + rand() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  radialGlow(ctx, cx + 52, cy - 48, 92, 'rgba(255,220,130,0.85)', 0.85);
  drawSymbol(ctx, 'COMET', cx + 34, cy - 30, 58, '#ffe9a8');
  drawSymbol(ctx, 'MOON', cx - 88, cy + 74, 22, 'rgba(219,233,255,0.9)');
  drawSymbol(ctx, 'STAR', cx - 52, cy - 88, 15, '#fff3c4');
  ctx.restore();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, 142, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(232,184,75,0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 142, cy); ctx.lineTo(cx + 142, cy);
  ctx.moveTo(cx, cy - 142); ctx.lineTo(cx, cy + 142);
  ctx.stroke();
  drawText(ctx, 'MOON \u00b7 STAR \u00b7 COMET \u2014 the sky agrees with the bookshelf.',
    cx, y + h - 64, {
      font: 'italic 700 16px Georgia, serif', color: '#ffe9b0', align: 'center',
    });
  return [closeButton(ctx, x + w - 152, y + h - 56, hoverId)];
}

export function drawJournalPanel(ctx, state, hoverId) {
  const x = 330;
  const y = 132;
  const w = 620;
  const h = 452;
  panelShell(ctx, x, y, w, h, '\u{1F4D6} CLUE JOURNAL',
    'everything the room has told you so far');
  if (state.journal.length === 0) {
    drawText(ctx, 'No clues yet. Search the room \u2014 start with what looks lifted, hollow or gilt.',
      x + w / 2, y + 150, {
        font: 'italic 600 16px Georgia, serif', color: '#b9cdd4', align: 'center',
      });
  }
  let ly = y + 112;
  for (const entry of state.journal.slice(-9)) {
    drawSymbol(ctx, 'STAR', x + 52, ly, 7, GOLD);
    const used = wrapText(ctx, entry, x + 74, ly, w - 116, 21, {
      font: '600 16px Georgia, serif', color: INK, maxLines: 2,
    });
    ly += used * 21 + 13;
    if (ly > y + h - 80) break;
  }
  return [closeButton(ctx, x + w - 152, y + h - 56, hoverId)];
}

export function drawHelpPanel(ctx, state, hoverId) {
  const x = 330;
  const y = 132;
  const w = 620;
  const h = 452;
  panelShell(ctx, x, y, w, h, '? HOW TO ESCAPE',
    'one room \u00b7 three locks \u00b7 dawn is waiting');
  const lines = [
    ['\u{1F5B1} Click', 'Search the 14 hotspots: rug, drawer, bookshelf, mural, telescope, globe, candles, clock, window, lamp, papers, safe, dial door.'],
    ['\u{1F392} Items', 'Click an inventory item to hold it (keys 1\u20138), then click where to use it. The key opens the drawer; the lens reads the mural.'],
    ['\u{1F510} Locks', 'LOCK 1 desk drawer \u2192 LOCK 2 keypad safe \u2192 LOCK 3 dial door. Each lock\u2019s clue is hidden in plain sight.'],
    ['\u{1F4A1} Hints', 'HINT gives a 3-step ladder for the current lock, +30s each. JOURNAL (J) re-reads every clue found.'],
    ['\u2328 Keys', 'Digits type on the keypad. Esc closes panels. H = hint, J = journal.'],
    ['\u2605 Score', 'Faster with fewer hints earns more stars. The clock starts when the door clicks shut.'],
  ];
  let ly = y + 118;
  for (const [head, body] of lines) {
    drawText(ctx, head, x + 44, ly, {
      font: '700 17px Georgia, serif', color: '#ffd76a',
    });
    const used = wrapText(ctx, body, x + 150, ly, w - 194, 21, {
      font: '600 15.5px Georgia, serif', color: INK, maxLines: 3,
    });
    ly += Math.max(34, used * 21 + 12);
  }
  return [closeButton(ctx, x + w - 152, y + h - 56, hoverId)];
}

export function drawVictoryCard(ctx, state, elapsedSeconds, hoverId) {
  const x = 340;
  const y = 168;
  const w = 600;
  const h = 372;
  fillRounded(ctx, x, y, w, h, 20,
    verticalGradient(ctx, y, y + h, [[0, 'rgba(30,42,52,0.96)'], [1, 'rgba(12,30,38,0.96)']]),
    GOLD, 3.5);
  drawText(ctx, '\u2600 YOU ESCAPED \u2600', x + w / 2, y + 54, {
    font: '700 40px Georgia, serif', color: '#ffe9b0', align: 'center', shadow: true,
  });
  drawText(ctx, 'MOON \u00b7 STAR \u00b7 COMET \u2014 the Meridian Vault opens to dawn',
    x + w / 2, y + 92, {
      font: 'italic 600 16.5px Georgia, serif', color: '#ffd98a', align: 'center',
    });
  const stars = starRating(elapsedSeconds, state.hintsUsed);
  for (let i = 0; i < 3; i++) {
    drawSymbol(ctx, 'STAR', x + w / 2 - 64 + i * 64, y + 148, 27,
      i < stars ? '#ffd76a' : 'rgba(185,205,212,0.35)');
  }
  drawText(ctx, `time ${formatClock(elapsedSeconds)}   \u00b7   hints ${state.hintsUsed}   \u00b7   locks 3/3`,
    x + w / 2, y + 198, {
      font: '700 19px Georgia, serif', color: INK, align: 'center',
    });
  wrapText(ctx, endingText(state), x + 60, y + 238, w - 120, 24, {
    font: 'italic 600 16.5px Georgia, serif', color: '#d8e4e8',
    align: 'center', maxLines: 3,
  });
  const again = { id: 'again', label: '\u21bb PLAY AGAIN', x: x + w / 2 - 110, y: y + h - 70, w: 220, h: 50 };
  return [panelButton(ctx, again, hoverId, {
    fill: hoverId === 'panel:again' ? '#7a5510' : '#5d430c', color: '#fff0bc',
    font: '700 19px Georgia, serif',
  })];
}
