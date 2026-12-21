// inventory-hud.js — header (title, lock pips, timer, HINT/JOURNAL/HELP),
// the objective banner, the 8-slot labelled inventory bar and the message
// log. Item icons are drawn per item id so every slot reads at a glance.

import {
  INK, GOLD, fillRounded, verticalGradient, drawText, radialGlow,
} from './particles-and-light.js';
import { ITEMS, locksOpen, objectiveFor } from './puzzle-chain.js';
import { drawSymbol } from './room-scene.js';

export const HEADER_BUTTONS = [
  { id: 'hint', label: '\u{1F4A1} HINT', x: 884, y: 14, w: 104, h: 40 },
  { id: 'journal', label: '\u{1F4D6} JOURNAL', x: 996, y: 14, w: 128, h: 40 },
  { id: 'help', label: '? HELP', x: 1132, y: 14, w: 124, h: 40 },
];

export const SLOT_COUNT = 8;
export function inventorySlotRect(index) {
  return { x: 16 + index * 82, y: 632, w: 74, h: 80 };
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function drawHeaderButton(ctx, button, hoverId) {
  const hovered = hoverId === `button:${button.id}`;
  fillRounded(ctx, button.x, button.y, button.w, button.h, 12,
    hovered ? '#2c5a68' : '#173e4a', GOLD, hovered ? 3 : 2);
  drawText(ctx, button.label, button.x + button.w / 2, button.y + button.h / 2 + 1, {
    font: '700 16.5px Georgia, serif', color: '#ffe9b0', align: 'center',
  });
}

export function drawHeader(ctx, state, elapsedSeconds, hoverId) {
  ctx.fillStyle = verticalGradient(ctx, 0, 118, [[0, '#0b2530'], [1, '#0e303c']]);
  ctx.fillRect(0, 0, 1280, 118);
  ctx.fillStyle = 'rgba(232,184,75,0.55)';
  ctx.fillRect(0, 116, 1280, 2);
  drawSymbol(ctx, 'STAR', 34, 34, 15, GOLD);
  drawText(ctx, 'MERIDIAN VAULT', 58, 35, {
    font: '700 33px Georgia, serif', color: '#ffe9b0', shadow: true,
  });
  drawText(ctx, 'escape the astronomer\u2019s vault \u00b7 one room \u00b7 three locks', 20, 68, {
    font: 'italic 600 15px Georgia, serif', color: '#a9c6cf',
  });
  // Lock pips.
  drawText(ctx, `LOCKS ${locksOpen(state)}/3`, 520, 26, {
    font: '700 17px Georgia, serif', color: INK, align: 'center',
  });
  const pips = [
    ['DRAWER', state.drawerOpen],
    ['SAFE', state.safeOpen],
    ['DOOR', state.doorOpen],
  ];
  pips.forEach(([label, open], i) => {
    const x = 402 + i * 118;
    fillRounded(ctx, x, 40, 108, 34, 17,
      open ? 'rgba(24,84,52,0.95)' : 'rgba(74,48,14,0.9)',
      open ? '#7fd79a' : GOLD, 2);
    drawText(ctx, `${open ? '\u2713' : '\u25c6'} ${label}`, x + 54, 58, {
      font: '700 15.5px Georgia, serif',
      color: open ? '#c9f2d4' : '#ffe1a0', align: 'center',
    });
  });
  // Timer + hint count.
  drawText(ctx, `\u23f1 ${formatClock(elapsedSeconds)}`, 800, 36, {
    font: '700 27px Georgia, serif', color: '#ffe9b0', align: 'center', shadow: true,
  });
  drawText(ctx, state.hintsUsed === 0
    ? 'no hints used'
    : `${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'} \u00b7 +${state.penaltySeconds}s`,
  800, 66, {
    font: 'italic 600 14px Georgia, serif', color: '#a9c6cf', align: 'center',
  });
  for (const button of HEADER_BUTTONS) drawHeaderButton(ctx, button, hoverId);
  // Objective banner.
  fillRounded(ctx, 150, 84, 980, 30, 15, 'rgba(6,22,28,0.92)', 'rgba(232,184,75,0.8)', 1.8);
  drawText(ctx, `\u{1F3AF} ${objectiveFor(state)}`, 640, 100, {
    font: '700 17px Georgia, serif', color: '#ffe9b0', align: 'center',
  });
}

export function drawItemIcon(ctx, itemId, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  if (itemId === 'brass-key') {
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(-11, -11, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(17, 17); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(9, 9); ctx.lineTo(18, 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(15, 15); ctx.lineTo(23, 9); ctx.stroke();
  } else if (itemId === 'star-lens') {
    const glass = ctx.createRadialGradient(-5, -6, 2, 0, -2, 19);
    glass.addColorStop(0, 'rgba(220,240,255,0.95)');
    glass.addColorStop(1, 'rgba(90,150,200,0.55)');
    ctx.fillStyle = glass;
    ctx.beginPath(); ctx.arc(0, -4, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.stroke();
    drawSymbol(ctx, 'STAR', 0, -4, 9, '#fff3c4');
    ctx.strokeStyle = '#8a6414'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(11, 9); ctx.lineTo(20, 20); ctx.stroke();
  } else if (itemId === 'journal-page') {
    fillRounded(ctx, -15, -20, 30, 40, 3, '#efe3c2', '#9a7c46', 2);
    ctx.strokeStyle = 'rgba(90,70,40,0.8)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-9, -11 + i * 7);
      ctx.lineTo(i === 4 ? 2 : 9, -11 + i * 7);
      ctx.stroke();
    }
    drawSymbol(ctx, 'MOON', 6, -14, 5.5, '#a83a2e');
  } else if (itemId === 'matchbox') {
    fillRounded(ctx, -20, -11, 40, 24, 4, '#a83a2e', '#ffd98a', 2.2);
    drawText(ctx, 'MATCHES', 0, 2, {
      font: '700 8px Georgia, serif', color: '#ffe9b0', align: 'center',
    });
    ctx.strokeStyle = '#e8d9ae'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(12, -11); ctx.lineTo(20, -22); ctx.stroke();
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath(); ctx.arc(21, -23, 4, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'oil-can') {
    fillRounded(ctx, -14, -4, 28, 24, 5, '#3f6d7d', GOLD, 2.2);
    ctx.fillStyle = '#2c4e5a';
    ctx.beginPath();
    ctx.moveTo(-8, -4); ctx.lineTo(4, -18); ctx.lineTo(12, -18); ctx.lineTo(10, -4);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(12, -18); ctx.lineTo(22, -24); ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.arc(0, 8, 6, 0, Math.PI * 2); ctx.fill();
    drawText(ctx, 'OIL', 0, 9, {
      font: '700 8px Georgia, serif', color: '#2a1c05', align: 'center',
    });
  } else if (itemId === 'gilt-bookmark') {
    ctx.fillStyle = '#8a6414';
    ctx.beginPath();
    ctx.moveTo(-10, -21); ctx.lineTo(10, -21); ctx.lineTo(10, 21);
    ctx.lineTo(0, 12); ctx.lineTo(-10, 21);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.2; ctx.stroke();
    drawSymbol(ctx, 'MOON', 0, -13, 6, '#fff0bc');
    drawSymbol(ctx, 'STAR', 0, -1, 6, '#fff0bc');
    drawSymbol(ctx, 'COMET', 0, 11, 6, '#fff0bc');
  } else if (itemId === 'crank-gear') {
    ctx.fillStyle = '#d8a83e';
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i / 8) * Math.PI * 2);
      ctx.fillRect(-5, -22, 10, 11);
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a5510'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#2a1c05';
    ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6414'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(10, 10); ctx.lineTo(20, 20); ctx.stroke();
    ctx.fillStyle = '#5f3f1e';
    ctx.beginPath(); ctx.arc(21, 21, 5.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawInventoryBar(ctx, state, hoverId) {
  ctx.fillStyle = verticalGradient(ctx, 596, 720, [[0, '#0e303c'], [1, '#081e26']]);
  ctx.fillRect(0, 596, 1280, 124);
  ctx.fillStyle = 'rgba(232,184,75,0.55)';
  ctx.fillRect(0, 596, 1280, 2);
  drawText(ctx, '\u{1F392} INVENTORY \u2014 click an item to hold it, then click where to use it', 18, 615, {
    font: '700 15.5px Georgia, serif', color: INK,
  });
  for (let i = 0; i < SLOT_COUNT; i++) {
    const rect = inventorySlotRect(i);
    const itemId = state.inventory[i] || null;
    const selected = itemId && state.selected === itemId;
    const hovered = hoverId === `slot:${i}`;
    if (selected) radialGlow(ctx, rect.x + 37, rect.y + 34, 58, 'rgba(255,215,106,0.65)', 0.75);
    fillRounded(ctx, rect.x, rect.y, rect.w, rect.h, 10,
      selected ? '#3d3410' : itemId ? '#173e4a' : 'rgba(16,44,54,0.75)',
      selected ? '#ffd76a' : hovered && itemId ? GOLD : 'rgba(232,184,75,0.55)',
      selected ? 3.4 : 2);
    drawText(ctx, String(i + 1), rect.x + 10, rect.y + 12, {
      font: '700 12px Georgia, serif', color: 'rgba(243,229,195,0.65)', align: 'center',
    });
    if (itemId) {
      drawItemIcon(ctx, itemId, rect.x + 37, rect.y + 33, 0.92);
      drawText(ctx, ITEMS[itemId].name, rect.x + 37, rect.y + 67, {
        font: `700 ${ITEMS[itemId].name.length > 12 ? 10.5 : 12.5}px Georgia, serif`,
        color: selected ? '#ffe9b0' : INK, align: 'center',
      });
      if (selected) {
        fillRounded(ctx, rect.x + 34, rect.y + 4, 36, 15, 7, '#5d430c', '#ffd76a', 1.2);
        drawText(ctx, 'HELD', rect.x + 52, rect.y + 12, {
          font: '700 9.5px Georgia, serif', color: '#ffe9b0', align: 'center',
        });
      }
    } else {
      drawText(ctx, 'empty', rect.x + 37, rect.y + 42, {
        font: 'italic 600 13px Georgia, serif', color: 'rgba(169,198,207,0.5)', align: 'center',
      });
    }
  }
  // Message log, bottom right.
  const logX = 688;
  fillRounded(ctx, logX, 606, 576, 106, 12, 'rgba(6,22,28,0.92)', 'rgba(232,184,75,0.7)', 1.8);
  const latest = state.log[state.log.length - 1] || '';
  const previous = state.log[state.log.length - 2] || '';
  wrapText(ctx, `\u25b8 ${latest}`, logX + 18, 632, 540, 23, {
    font: '700 17.5px Georgia, serif', color: '#f7ecd0', maxLines: 3,
  });
  if (previous) {
    drawText(ctx, truncate(ctx, `\u00b7 ${previous}`, 540, 'italic 600 13.5px Georgia, serif'),
      logX + 18, 698, {
        font: 'italic 600 13.5px Georgia, serif', color: 'rgba(200,216,220,0.75)',
      });
  }
}

export function truncate(ctx, text, maxWidth, font) {
  ctx.save();
  ctx.font = font;
  let out = text;
  while (out.length > 4 && ctx.measureText(out).width > maxWidth)
    out = `${out.slice(0, -2)}\u2026`;
  ctx.restore();
  return out;
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight, opts = {}) {
  ctx.save();
  ctx.font = opts.font || '600 16px Georgia, serif';
  ctx.fillStyle = opts.color || INK;
  ctx.textAlign = opts.align || 'left';
  ctx.textBaseline = 'middle';
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  const shown = lines.slice(0, opts.maxLines || lines.length);
  shown.forEach((l, i) => {
    const drawX = opts.align === 'center' ? x + maxWidth / 2 : x;
    ctx.fillText(l, drawX, y + i * lineHeight);
  });
  ctx.restore();
  return shown.length;
}
