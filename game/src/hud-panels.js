// hud-panels.js — the dense HUD (title, objective, LOCK pips, timer, buttons), the labeled
// inventory bar + message log, and every close-up panel: keypad safe, dial door, journal,
// star-chart and bookshelf clues, help, title screen and victory screen.
import { ITEMS, DIAL_SYMBOLS, objective, locksOpen, fmtTime, starRating } from './puzzle-state.js';
import { rr, text, drawSymbol, CHART_STARS } from './room-art.js';

export const TOP_BUTTONS = [
  { id: 'hint', label: '💡 HINT', x: 884, y: 12, w: 92, h: 34 },
  { id: 'journal', label: '📖 JOURNAL', x: 984, y: 12, w: 118, h: 34 },
  { id: 'mute', label: '♪', x: 1110, y: 12, w: 52, h: 34 },
  { id: 'help', label: '? HELP', x: 1170, y: 12, w: 94, h: 34 },
];
export const PANEL = { x: 270, y: 118, w: 740, h: 464 };
export const CLOSE_BTN = { id: 'close', x: PANEL.x + PANEL.w - 58, y: PANEL.y + 12, w: 46, h: 38 };

export function keypadButtons() {
  const out = [], keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLEAR', '0', 'ENTER'];
  keys.forEach((k, i) => out.push({ id: 'pad:' + k, label: k, x: 640 + (i % 3) * 104, y: 268 + Math.floor(i / 3) * 72, w: 92, h: 60 }));
  return out;
}
export function dialButtons() {
  return [0, 1, 2].map(i => ({ id: 'ring:' + i, label: 'TURN RING ' + (i + 1), x: 352 + i * 196, y: 452, w: 172, h: 52 }));
}
export function panelButtons(s) {
  if (!s.panel) return [];
  if (s.panel === 'keypad') return [CLOSE_BTN, ...keypadButtons()];
  if (s.panel === 'dial') return [CLOSE_BTN, ...dialButtons(), { id: 'crank', label: s.crankFitted ? '⟳ TURN THE CRANK' : '⚙ FIT CRANK GEAR', x: 500, y: 516, w: 280, h: 52 }];
  return [CLOSE_BTN];
}
function button(g, b, opts = {}) {
  rr(g, b.x, b.y, b.w, b.h, 9);
  g.fillStyle = opts.fill || '#1d3a44'; g.fill();
  g.strokeStyle = opts.stroke || '#c9973f'; g.lineWidth = 2.2; g.stroke();
  text(g, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, opts.size || 17, opts.color || '#ffe9a8');
}
function wrap(g, str, x, y, maxW, size, color, lh = 24, align = 'left') {
  g.font = `bold ${size}px Georgia, serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
  const words = str.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (g.measureText(line + ' ' + w).width > maxW && line) { g.fillText(line, x, yy); line = w; yy += lh; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) g.fillText(line, x, yy);
  return yy;
}

export function drawHUD(g, s, t, muted) {
  const grad = g.createLinearGradient(0, 0, 0, 78); grad.addColorStop(0, '#0d2731'); grad.addColorStop(1, '#12333d');
  g.fillStyle = grad; g.fillRect(0, 0, 1280, 78);
  g.fillStyle = '#c9973f'; g.fillRect(0, 76, 1280, 2.5);
  text(g, '✦ MERIDIAN VAULT', 18, 24, 27, '#ffd98a', 'left');
  text(g, 'escape the astronomer’s vault', 20, 56, 15, '#9fc3c9', 'left', 'normal');
  // lock pips
  const names = ['DRAWER', 'SAFE', 'DOOR'], open = [s.drawerOpen, s.safeOpen, s.escaped];
  text(g, `LOCKS ${locksOpen(s)}/3`, 470, 20, 18, '#ffe9a8');
  names.forEach((n, i) => {
    const x = 386 + i * 92;
    rr(g, x, 34, 84, 32, 8); g.fillStyle = open[i] ? '#1d5c3a' : '#3a2a12'; g.fill();
    g.strokeStyle = open[i] ? '#7fe0a8' : '#c9973f'; g.lineWidth = 2; g.stroke();
    text(g, (open[i] ? '✓ ' : '◆ ') + n, x + 42, 51, 14, open[i] ? '#b8ffd2' : '#ffd98a');
  });
  text(g, '⏱ ' + fmtTime(s.elapsed + s.penalty), 742, 24, 24, '#fff2cf');
  text(g, s.penalty ? `incl. +${s.penalty}s hints` : 'no hints used', 742, 55, 13, '#9fc3c9', 'center', 'normal');
  for (const b of TOP_BUTTONS) button(g, b.id === 'mute' ? { ...b, label: muted ? '♪✕' : '♪' } : b, { size: 15 });
  // objective strip over the room's top edge
  rr(g, 300, 84, 680, 30, 8); g.fillStyle = 'rgba(10,24,30,.88)'; g.fill();
  g.strokeStyle = 'rgba(201,151,63,.8)'; g.lineWidth = 1.6; g.stroke();
  text(g, '🎯 ' + objective(s), 640, 100, 16.5, '#ffe9a8');
}
export function drawItemIcon(g, id, x, y, r) {
  if (id === 'brass-key') drawSymbol(g, 'KEY', x, y, r, '#ffd98a');
  else if (id === 'star-lens') {
    g.strokeStyle = '#c9973f'; g.lineWidth = 4; g.beginPath(); g.arc(x, y - 4, r * 0.72, 0, 6.283); g.stroke();
    g.fillStyle = 'rgba(160,210,255,.4)'; g.beginPath(); g.arc(x, y - 4, r * 0.66, 0, 6.283); g.fill();
    drawSymbol(g, 'STAR', x, y - 4, r * 0.34, '#fff2cf');
    g.strokeStyle = '#8a6d2f'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + r * 0.5, y + r * 0.45); g.lineTo(x + r * 0.85, y + r * 0.9); g.stroke();
  } else if (id === 'journal') {
    rr(g, x - r * 0.62, y - r * 0.8, r * 1.24, r * 1.6, 4); g.fillStyle = '#efe3c2'; g.fill();
    g.strokeStyle = '#8a6d2f'; g.lineWidth = 2.5; g.stroke();
    g.strokeStyle = '#7a6a45'; g.lineWidth = 2;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x - r * 0.42, y - r * 0.45 + i * r * 0.34); g.lineTo(x + r * 0.42, y - r * 0.45 + i * r * 0.34); g.stroke(); }
    drawSymbol(g, 'MOON', x, y - r * 0.55, r * 0.2, '#7a3b2e');
  } else {
    g.strokeStyle = '#ffd98a'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r * 0.55, 0, 6.283); g.stroke();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55); g.lineTo(x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88); g.stroke(); }
    g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(x, y, r * 0.2, 0, 6.283); g.fill();
  }
}
export function inventorySlots(s) {
  return Array.from({ length: 6 }, (_, i) => ({ id: 'slot:' + i, x: 16 + i * 100, y: 618, w: 92, h: 92 }));
}
export function drawBottomBar(g, s) {
  const grad = g.createLinearGradient(0, 588, 0, 720); grad.addColorStop(0, '#12333d'); grad.addColorStop(1, '#0a1e26');
  g.fillStyle = grad; g.fillRect(0, 588, 1280, 132);
  g.fillStyle = '#c9973f'; g.fillRect(0, 588, 1280, 2.5);
  text(g, '🎒 INVENTORY — click an item to select it, then click where to use it', 18, 604, 15, '#9fc3c9', 'left');
  inventorySlots(s).forEach((slot, i) => {
    const id = s.inventory[i];
    rr(g, slot.x, slot.y, slot.w, slot.h, 10);
    g.fillStyle = id && s.selected === id ? '#3a2f14' : '#16262e'; g.fill();
    g.strokeStyle = id && s.selected === id ? '#ffd98a' : 'rgba(201,151,63,.55)';
    g.lineWidth = id && s.selected === id ? 3.5 : 1.8; g.stroke();
    text(g, String(i + 1), slot.x + 12, slot.y + 13, 13, '#7d9aa3');
    if (id) {
      drawItemIcon(g, id, slot.x + 46, slot.y + 36, 24);
      text(g, ITEMS[id].name, slot.x + 46, slot.y + 76, 13.5, s.selected === id ? '#ffe9a8' : '#d9e6ea');
    } else text(g, 'empty', slot.x + 46, slot.y + 48, 13, '#4d666e', 'center', 'normal');
  });
  // message + log panel
  rr(g, 632, 600, 632, 110, 10); g.fillStyle = 'rgba(10,24,30,.75)'; g.fill();
  g.strokeStyle = 'rgba(201,151,63,.55)'; g.lineWidth = 1.8; g.stroke();
  wrap(g, '▸ ' + s.message, 650, 622, 596, 18, '#fff2cf', 23);
  s.log.slice(1, 3).forEach((line, i) => wrap(g, '· ' + line, 650, 672 + i * 20, 596, 13.5, '#7d9aa3', 18));
}
function panelShell(g, title, sub) {
  g.fillStyle = 'rgba(4,12,16,.72)'; g.fillRect(0, 78, 1280, 510);
  rr(g, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 16);
  const grad = g.createLinearGradient(0, PANEL.y, 0, PANEL.y + PANEL.h);
  grad.addColorStop(0, '#1a3d47'); grad.addColorStop(1, '#10262f');
  g.fillStyle = grad; g.fill(); g.strokeStyle = '#c9973f'; g.lineWidth = 3.5; g.stroke();
  text(g, title, PANEL.x + PANEL.w / 2, PANEL.y + 30, 30, '#ffd98a');
  if (sub) text(g, sub, PANEL.x + PANEL.w / 2, PANEL.y + 58, 16, '#9fc3c9', 'center', 'normal');
  button(g, { ...CLOSE_BTN, label: '✕' }, { size: 20, fill: '#5c2a1d' });
}
function miniChart(g, x, y, w, h, t) {
  rr(g, x, y, w, h, 10); g.fillStyle = '#14264a'; g.fill(); g.strokeStyle = '#c9973f'; g.lineWidth = 2.5; g.stroke();
  text(g, '★ THE MERIDIAN LINE ★', x + w / 2, y + 24, 16, '#ffd98a');
  const pts = CHART_STARS.map(p => ({ x: x + (p.x - 248) / 276 * w, y: y + 34 + (p.y - 128) / 190 * (h - 44), d: p.d }));
  g.strokeStyle = 'rgba(255,217,138,.85)'; g.lineWidth = 2.4; g.setLineDash([6, 5]); g.beginPath();
  pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke(); g.setLineDash([]);
  pts.forEach((p, i) => {
    drawSymbol(g, 'STAR', p.x, p.y, 15, '#ffe9a8');
    g.fillStyle = '#c9973f'; g.beginPath(); g.arc(p.x + 24, p.y - 24, 16, 0, 6.283); g.fill();
    g.strokeStyle = '#fff2cf'; g.lineWidth = 2; g.stroke();
    text(g, p.d, p.x + 24, p.y - 23, 21, '#241a05');
    text(g, 'star ' + (i + 1), p.x, p.y + 30, 13, '#9fc3ff');
  });
}
export function drawPanel(g, s, t) {
  if (!s.panel) return;
  if (s.panel === 'keypad') {
    panelShell(g, '◆ LOCK 2 · KEYPAD SAFE', 'Four digits. The mural across the room numbers its stars — in line order.');
    miniChart(g, 306, 196, 300, 330, t);
    rr(g, 640, 196, 296, 56, 10); g.fillStyle = s.safeOpen ? '#1d5c3a' : '#0d2b1e'; g.fill();
    g.strokeStyle = '#7fe0a8'; g.lineWidth = 2.5; g.stroke();
    text(g, s.safeOpen ? '✓ OPEN' : (s.keypadEntry.padEnd(4, '·').split('').join(' ')), 788, 225, 34, '#b8ffd2');
    for (const b of keypadButtons()) button(g, b, { size: b.label.length > 1 ? 17 : 26, fill: b.label === 'ENTER' ? '#1d5c3a' : b.label === 'CLEAR' ? '#5c2a1d' : '#22363f' });
    if (s.safeOpen) text(g, 'The crank gear is yours — it is in your inventory.', 640, 566, 16, '#b8ffd2');
  } else if (s.panel === 'dial') {
    panelShell(g, '⚙ LOCK 3 · DIAL DOOR', 'Turn each ring so the right symbol sits under the gold marker. The gilt book spines know the order.');
    // clue strip: three gilt spines
    ['MOON', 'STAR', 'COMET'].forEach((sym, i) => {
      const x = 486 + i * 104;
      rr(g, x, 186, 84, 64, 7); g.fillStyle = '#a87f2a'; g.fill(); g.strokeStyle = '#ffe9a8'; g.lineWidth = 2; g.stroke();
      drawSymbol(g, sym, x + 42, 212, 15, '#fff0bc');
      text(g, sym, x + 42, 240, 13, '#241a05');
    });
    text(g, 'gilt spines,', 478, 204, 15, '#9fc3c9', 'right', 'normal'); text(g, 'left → right:', 478, 226, 15, '#9fc3c9', 'right', 'normal');
    for (let i = 0; i < 3; i++) {
      const cx = 438 + i * 196, cy = 356;
      g.fillStyle = '#22303a'; g.beginPath(); g.arc(cx, cy, 84, 0, 6.283); g.fill();
      g.strokeStyle = s.dialAligned ? '#7fe0a8' : '#c9973f'; g.lineWidth = 5; g.stroke();
      g.fillStyle = '#ffd98a'; g.beginPath(); g.moveTo(cx - 11, cy - 104); g.lineTo(cx + 11, cy - 104); g.lineTo(cx, cy - 88); g.closePath(); g.fill();
      DIAL_SYMBOLS.forEach((sym, k) => {
        const a = -Math.PI / 2 + ((k - s.dial[i]) * Math.PI) / 3;
        const px = cx + Math.cos(a) * 58, py = cy + Math.sin(a) * 58, cur = k === s.dial[i];
        if (cur) { g.fillStyle = 'rgba(255,217,138,.22)'; g.beginPath(); g.arc(px, py, 25, 0, 6.283); g.fill(); }
        drawSymbol(g, sym, px, py, cur ? 17 : 12, cur ? '#ffe9a8' : '#7d9aa3');
      });
      text(g, DIAL_SYMBOLS[s.dial[i]], cx, cy + 2, 17, s.dialAligned ? '#b8ffd2' : '#fff2cf');
    }
    for (const b of dialButtons()) button(g, b, { size: 16 });
    button(g, panelButtons(s).find(b => b.id === 'crank'), { size: 19, fill: s.dialAligned ? '#1d5c3a' : '#3a2a12' });
  } else if (s.panel === 'chart') {
    panelShell(g, '★ STAR-CHART MURAL', 'A clue hidden in plain sight: four bright stars, numbered along the Meridian line.');
    miniChart(g, 400, 196, 480, 330, t);
    text(g, s.inventory.includes('star-lens') ? 'Through the star lens the digits are crisp: read them star 1 → 4.' : 'Squinting helps. A lens would help more.', 640, 552, 17, '#ffe9a8');
  } else if (s.panel === 'books') {
    panelShell(g, '📚 BOOKSHELF · GILT SPINES', 'Among hundreds of spines, three are gilt — and each carries a symbol.');
    ['MOON', 'STAR', 'COMET'].forEach((sym, i) => {
      const x = 420 + i * 150;
      rr(g, x, 216, 110, 250, 8); g.fillStyle = '#a87f2a'; g.fill(); g.strokeStyle = '#ffe9a8'; g.lineWidth = 3; g.stroke();
      g.fillStyle = 'rgba(255,240,200,.6)'; g.fillRect(x + 10, 240, 90, 4); g.fillRect(x + 10, 430, 90, 4);
      drawSymbol(g, sym, x + 55, 322, 34, '#fff0bc');
      text(g, sym, x + 55, 392, 20, '#241a05');
      text(g, 'ring ' + (i + 1), x + 55, 486, 15, '#9fc3c9');
    });
    text(g, 'Left to right, the gilt spines read MOON · STAR · COMET — a dial order, surely.', 640, 540, 18, '#ffe9a8');
  } else if (s.panel === 'journal') {
    panelShell(g, '📖 JOURNAL PAGE', s.inventory.includes('journal') ? 'The astronomer’s hand, hurried but clear.' : 'You have not found the journal yet — it is locked away somewhere.');
    rr(g, 420, 200, 440, 320, 10); g.fillStyle = '#efe3c2'; g.fill(); g.strokeStyle = '#8a6d2f'; g.lineWidth = 3; g.stroke();
    const lines = s.inventory.includes('journal')
      ? ['“Midnight seals the vault.', 'Three locks, as always:', 'the drawer, the safe, the door.', '', 'Follow the Meridian line,', 'star by star, for the safe.', 'The gilt spines turn the door.', '', '— E. Vane, astronomer”']
      : ['(blank for now)', '', 'Find the journal page', 'and its clues appear here.'];
    lines.forEach((l, i) => text(g, l, 640, 248 + i * 32, 21, '#3a2a12', 'center', 'normal'));
  } else if (s.panel === 'help') {
    panelShell(g, '? HOW TO PLAY', 'One room. Three locks. Everything you need is in plain sight.');
    const rows = [
      '🖱  Click glowing hotspots to search, read clues and open locks.',
      '🎒  Click an inventory item to select it, then click where to use it.',
      '🔢  LOCK 2 is a keypad — type digits or click them, then ENTER.',
      '⚙  LOCK 3 is a dial — click rings (or TURN RING) to rotate symbols.',
      '💡  H = hint (+30s) · J = journal · 1-6 = inventory · Esc = close panel.',
      '★  Escape fast with few hints for a 3-star rating. Best time is saved.',
    ];
    rows.forEach((r, i) => text(g, r, 640, 250 + i * 48, 19, '#e8f2f4'));
  }
}
export function drawTitle(g, s, t, best) {
  g.fillStyle = 'rgba(4,12,16,.66)'; g.fillRect(0, 78, 1280, 510);
  rr(g, 290, 118, 700, 452, 18);
  const grad = g.createLinearGradient(0, 118, 0, 570); grad.addColorStop(0, 'rgba(26,61,71,.97)'); grad.addColorStop(1, 'rgba(13,32,40,.97)');
  g.fillStyle = grad; g.fill(); g.strokeStyle = '#c9973f'; g.lineWidth = 3.5; g.stroke();
  drawSymbol(g, 'MOON', 640, 178, 26, '#ffd98a');
  text(g, 'MERIDIAN VAULT', 640, 232, 54, '#ffd98a');
  text(g, 'Escape the astronomer’s vault before dawn', 640, 272, 20, '#cfe0e8', 'center', 'normal');
  const feats = ['🔒 1 room · 3 chained locks — drawer, keypad safe, dial door',
    '★ a star-chart clue hidden in plain sight · gilt book-spine symbols',
    '🎒 inventory of found items · journal · hints · timer · star rating'];
  feats.forEach((f, i) => text(g, f, 640, 318 + i * 34, 18, '#e8f2f4'));
  button(g, { id: 'start', label: '▶  ENTER THE VAULT', x: 490, y: 436, w: 300, h: 58 }, { size: 22, fill: '#1d5c3a' });
  text(g, 'click hotspots · select items · H hint · J journal' + (best ? ` · best escape ${fmtTime(best)}` : ''), 640, 528, 15, '#9fc3c9', 'center', 'normal');
}
export function drawVictory(g, s, best) {
  g.fillStyle = 'rgba(20,30,20,.55)'; g.fillRect(0, 78, 1280, 510);
  rr(g, 340, 128, 600, 432, 18);
  const grad = g.createLinearGradient(0, 128, 0, 560); grad.addColorStop(0, 'rgba(29,92,58,.97)'); grad.addColorStop(1, 'rgba(16,44,34,.97)');
  g.fillStyle = grad; g.fill(); g.strokeStyle = '#7fe0a8'; g.lineWidth = 3.5; g.stroke();
  text(g, '🌅 YOU ESCAPED!', 640, 192, 48, '#b8ffd2');
  text(g, 'All three locks open — drawer, keypad safe and dial door.', 640, 238, 18, '#e8f2f4', 'center', 'normal');
  const stars = starRating(s);
  for (let i = 0; i < 3; i++) drawSymbol(g, 'STAR', 580 + i * 60, 292, 24, i < stars ? '#ffd98a' : 'rgba(255,255,255,.25)');
  const rows = [[`⏱ Escape time`, fmtTime(s.elapsed + s.penalty)], ['💡 Hints used', String(s.hintsUsed)],
    ['🔒 Locks opened', '3 / 3'], ['🏆 Best time', best ? fmtTime(best) : fmtTime(s.elapsed + s.penalty)]];
  rows.forEach((r, i) => { text(g, r[0], 500, 352 + i * 36, 19, '#cfe0e8', 'left'); text(g, r[1], 780, 352 + i * 36, 19, '#fff2cf', 'right'); });
  button(g, { id: 'restart', label: '⟳  PLAY AGAIN', x: 500, y: 486, w: 280, h: 54 }, { size: 20, fill: '#1d3a44' });
}
