// room-art.js — draws the whole Meridian Vault in one 1280x720 frame: arched moon window,
// telescope, star-chart mural (the clue in plain sight), gilt-spined bookshelf, desk with
// LOCK 1 drawer, wall safe with LOCK 2 keypad, grandfather clock, and the LOCK 3 dial door.
// Warm brass on deep teal; every lock wears a readable brass plaque.
import { DIAL_SYMBOLS } from './puzzle-state.js';

export const HOTSPOTS = [
  { id: 'window',    label: 'Arched window',        x: 44,   y: 104, w: 176, h: 250 },
  { id: 'chart',     label: 'Star-chart mural',     x: 248,  y: 128, w: 276, h: 190 },
  { id: 'books',     label: 'Bookshelf',            x: 544,  y: 128, w: 168, h: 306 },
  { id: 'clock',     label: 'Grandfather clock',    x: 928,  y: 128, w: 84,  h: 306 },
  { id: 'door',      label: 'Vault door · LOCK 3',  x: 1032, y: 96,  w: 216, h: 492 },
  { id: 'safe',      label: 'Keypad safe · LOCK 2', x: 736,  y: 318, w: 176, h: 168 },
  { id: 'telescope', label: 'Telescope',            x: 64,   y: 372, w: 190, h: 190 },
  { id: 'drawer',    label: 'Desk drawer · LOCK 1', x: 330,  y: 452, w: 200, h: 78 },
  { id: 'desk',      label: 'Astronomer desk',      x: 248,  y: 396, w: 300, h: 56 },
  { id: 'plant',     label: 'Moonfern plant',       x: 724,  y: 462, w: 96,  h: 118 },
  { id: 'rug',       label: 'Worn rug',             x: 330,  y: 538, w: 420, h: 48 },
];
export const CHART_STARS = [ // mural constellation: digit beside each numbered star, line order
  { x: 300, y: 276, d: '4' }, { x: 366, y: 212, d: '7' }, { x: 428, y: 252, d: '2' }, { x: 478, y: 184, d: '9' },
];
const BOOK_COLORS = ['#7a3b2e', '#2e5a6b', '#8a6d2f', '#4a3b6b', '#5d7247', '#93392f', '#31597a', '#7d5a33'];

export function rr(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
export function text(g, str, x, y, size, color, align = 'center', weight = 'bold') {
  g.fillStyle = color; g.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  g.textAlign = align; g.textBaseline = 'middle'; g.fillText(str, x, y);
}
export function plaque(g, str, x, y, w, open) {
  rr(g, x, y, w, 26, 6); g.fillStyle = open ? '#1d5c3a' : '#3a2a12'; g.fill();
  g.strokeStyle = open ? '#7fe0a8' : '#c9973f'; g.lineWidth = 1.6; g.stroke();
  const label = (open ? '✓ ' : '◆ ') + str;
  g.font = 'bold 15px Georgia, serif';
  const size = Math.min(15, 15 * (w - 14) / Math.max(1, g.measureText(label).width));
  text(g, label, x + w / 2, y + 14, size, open ? '#b8ffd2' : '#ffd98a');
}
export function drawSymbol(g, name, x, y, r, color) {
  g.save(); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = Math.max(2, r * 0.16); g.lineCap = 'round';
  if (name === 'MOON') { g.beginPath(); g.arc(x, y, r, 0.6, 5.7); g.arc(x + r * 0.45, y - r * 0.2, r * 0.78, 5.5, 0.9, true); g.closePath(); g.fill(); }
  else if (name === 'STAR') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r; const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.fill(); }
  else if (name === 'COMET') { g.beginPath(); g.arc(x + r * 0.35, y - r * 0.35, r * 0.42, 0, 6.283); g.fill(); for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(x + r * 0.1, y - r * 0.1 + i * r * 0.3); g.lineTo(x - r, y + r * 0.75 + i * r * 0.35); g.stroke(); } }
  else if (name === 'KEY') { g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.45, 0, 6.283); g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + r * 0.85, y + r * 0.85); g.moveTo(x + r * 0.5, y + r * 0.5); g.lineTo(x + r * 0.85, y + r * 0.35); g.stroke(); }
  else if (name === 'EYE') { g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x, y - r * 0.95, x + r, y); g.quadraticCurveTo(x, y + r * 0.95, x - r, y); g.stroke(); g.beginPath(); g.arc(x, y, r * 0.34, 0, 6.283); g.fill(); }
  else { g.beginPath(); for (let i = 0; i <= 24; i++) { const px = x - r + (2 * r * i) / 24, py = y + Math.sin(i / 24 * 6.283) * r * 0.4; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
  g.restore();
}

function window_(g, t) {
  const grad = g.createLinearGradient(0, 100, 0, 360); grad.addColorStop(0, '#0b1e3f'); grad.addColorStop(1, '#274b73');
  g.beginPath(); g.moveTo(52, 354); g.lineTo(52, 190); g.arc(132, 190, 80, Math.PI, 0); g.lineTo(212, 354); g.closePath();
  g.fillStyle = grad; g.fill(); g.strokeStyle = '#8a6d2f'; g.lineWidth = 7; g.stroke();
  let s = 42; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { const x = 60 + rnd() * 145, y = 118 + rnd() * 225; g.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 1.4 + i)); g.fillStyle = '#fff6d8'; g.fillRect(x, y, 2.2, 2.2); }
  g.globalAlpha = 1;
  const mg = g.createRadialGradient(168, 152, 4, 168, 152, 46); mg.addColorStop(0, 'rgba(255,244,200,.95)'); mg.addColorStop(1, 'rgba(255,244,200,0)');
  g.fillStyle = mg; g.beginPath(); g.arc(168, 152, 46, 0, 6.283); g.fill();
  g.fillStyle = '#fdf3cf'; g.beginPath(); g.arc(168, 152, 24, 0, 6.283); g.fill();
  g.fillStyle = '#e8d9a8'; [[160, 144, 5], [176, 160, 4], [166, 166, 3]].forEach(c => { g.beginPath(); g.arc(c[0], c[1], c[2], 0, 6.283); g.fill(); });
  g.strokeStyle = '#5d4a22'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(132, 112); g.lineTo(132, 354); g.moveTo(52, 250); g.lineTo(212, 250); g.stroke();
  g.fillStyle = 'rgba(190,220,255,.10)';
  g.beginPath(); g.moveTo(70, 354); g.lineTo(212, 354); g.lineTo(470, 588); g.lineTo(210, 588); g.closePath(); g.fill();
}
function chart(g, s, t) {
  rr(g, 248, 128, 276, 190, 8); const grad = g.createLinearGradient(0, 128, 0, 318);
  grad.addColorStop(0, '#1b2c52'); grad.addColorStop(1, '#101d3a'); g.fillStyle = grad; g.fill();
  g.strokeStyle = '#c9973f'; g.lineWidth = 4; g.stroke();
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 60; i++) { g.globalAlpha = 0.25 + rnd() * 0.6; g.fillStyle = '#cfe0ff'; g.fillRect(258 + rnd() * 256, 162 + rnd() * 148, 2, 2); }
  g.globalAlpha = 1;
  g.strokeStyle = 'rgba(255,217,138,.85)'; g.lineWidth = 2.4; g.setLineDash([6, 5]); g.beginPath();
  CHART_STARS.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke(); g.setLineDash([]);
  CHART_STARS.forEach((p, i) => {
    const pulse = 1 + 0.12 * Math.sin(t * 2.4 + i * 1.3);
    const glow = g.createRadialGradient(p.x, p.y, 2, p.x, p.y, 30 * pulse);
    glow.addColorStop(0, 'rgba(255,230,160,.95)'); glow.addColorStop(1, 'rgba(255,230,160,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(p.x, p.y, 30 * pulse, 0, 6.283); g.fill();
    drawSymbol(g, 'STAR', p.x, p.y, 13, '#ffe9a8');
    g.fillStyle = '#c9973f'; g.beginPath(); g.arc(p.x + 20, p.y - 20, 14, 0, 6.283); g.fill();
    g.strokeStyle = '#fff2cf'; g.lineWidth = 2; g.stroke();
    text(g, p.d, p.x + 20, p.y - 19, 19, '#241a05');
    text(g, String(i + 1), p.x - 20, p.y + 22, 14, '#9fc3ff');
  });
  text(g, '★ STAR CHART · THE MERIDIAN LINE ★', 386, 148, 16, '#ffd98a');
  plaque(g, 'CLUE IN PLAIN SIGHT', 306, 324, 160, s.safeOpen);
}
function bookshelf(g, t) {
  rr(g, 544, 128, 168, 306, 6); g.fillStyle = '#3d2817'; g.fill(); g.strokeStyle = '#8a6d2f'; g.lineWidth = 4; g.stroke();
  const gilt = { '1-2': 'MOON', '2-5': 'STAR', '3-1': 'COMET' };
  for (let row = 0; row < 4; row++) {
    const y = 140 + row * 72; let x = 554;
    for (let i = 0; x < 688; i++) {
      const w = 13 + ((row * 7 + i * 5) % 8), h = 56 + ((row + i * 3) % 12), key = `${row}-${i}`;
      const isGilt = key in gilt;
      g.fillStyle = isGilt ? '#a87f2a' : BOOK_COLORS[(row * 3 + i) % BOOK_COLORS.length];
      g.fillRect(x, y + 64 - h, w, h);
      g.fillStyle = 'rgba(255,240,200,.55)'; g.fillRect(x + 2, y + 64 - h + 6, w - 4, 2.4); g.fillRect(x + 2, y + 52, w - 4, 2.4);
      if (isGilt) { drawSymbol(g, gilt[key], x + w / 2, y + 34, 8, '#fff0bc'); }
      x += w + 2.5;
    }
    g.fillStyle = '#5d4023'; g.fillRect(550, y + 64, 156, 8);
  }
  plaque(g, 'GILT SPINES = DIAL ORDER', 532, 440, 192, false);
}
function desk(g, s, t) {
  const flick = 0.9 + 0.1 * Math.sin(t * 11) + 0.05 * Math.sin(t * 23);
  const cone = g.createRadialGradient(292, 372, 6, 292, 372, 190 * flick);
  cone.addColorStop(0, 'rgba(255,196,96,.42)'); cone.addColorStop(1, 'rgba(255,196,96,0)');
  g.fillStyle = cone; g.beginPath(); g.arc(292, 372, 190 * flick, 0, 6.283); g.fill();
  g.fillStyle = '#4a3018'; g.fillRect(248, 424, 300, 16);
  g.fillStyle = '#3a2612'; g.fillRect(258, 440, 280, 112);
  g.fillStyle = '#2c1c0c'; g.fillRect(262, 552, 18, 36); g.fillRect(516, 552, 18, 36);
  // lamp, papers, tea, atlas stack
  g.strokeStyle = '#c9973f'; g.lineWidth = 5; g.beginPath(); g.moveTo(292, 424); g.lineTo(292, 386); g.stroke();
  g.fillStyle = '#1d6b5a'; g.beginPath(); g.moveTo(262, 388); g.lineTo(322, 388); g.lineTo(306, 358); g.lineTo(278, 358); g.closePath(); g.fill();
  g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(292, 390, 7 * flick, 0, 6.283); g.fill();
  g.fillStyle = '#efe3c2'; g.fillRect(356, 402, 74, 22); g.fillRect(446, 398, 60, 26);
  g.strokeStyle = '#8a7a52'; g.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(362, 408 + i * 5); g.lineTo(422, 408 + i * 5); g.stroke(); }
  drawSymbol(g, 'STAR', 476, 410, 9, '#7a3b2e');
  g.fillStyle = '#7a3b2e'; g.fillRect(512, 404, 30, 9); g.fillStyle = '#2e5a6b'; g.fillRect(514, 395, 27, 9);
  g.fillStyle = '#e8e2d2'; g.beginPath(); g.arc(338, 414, 10, 0, 6.283); g.fill();
  // drawer (LOCK 1)
  const pull = s.drawerOpen ? 26 : 0;
  rr(g, 330, 452 + pull * 0.25, 200, 78, 6);
  g.fillStyle = s.drawerOpen ? '#6b4a26' : '#54391d'; g.fill();
  g.strokeStyle = s.drawerOpen ? '#7fe0a8' : '#c9973f'; g.lineWidth = 3; g.stroke();
  if (s.drawerOpen) { g.fillStyle = 'rgba(255,217,138,.28)'; g.fillRect(340, 462, 180, 58); text(g, '✦ lens + journal found ✦', 430, 492, 16, '#ffe9a8'); }
  else {
    g.fillStyle = '#c9973f'; g.beginPath(); g.arc(430, 484, 15, 0, 6.283); g.fill();
    g.fillStyle = '#241a05'; g.beginPath(); g.arc(430, 480, 5.5, 0, 6.283); g.fill(); g.fillRect(427.5, 480, 5, 13);
    text(g, 'brass keyhole', 430, 516, 14, '#d9c493');
  }
  plaque(g, 'LOCK 1 · DESK DRAWER', 338, 556, 184, s.drawerOpen);
}
function safe(g, s, t) {
  rr(g, 736, 318, 176, 168, 10);
  const grad = g.createLinearGradient(736, 318, 912, 486); grad.addColorStop(0, '#4b5a63'); grad.addColorStop(1, '#26333b');
  g.fillStyle = grad; g.fill(); g.strokeStyle = s.safeOpen ? '#7fe0a8' : '#c9973f'; g.lineWidth = 4; g.stroke();
  if (s.safeOpen) {
    g.fillStyle = '#141d22'; g.fillRect(752, 334, 92, 118);
    g.fillStyle = 'rgba(255,217,138,.35)'; g.fillRect(752, 334, 92, 118);
    drawSymbol(g, 'KEY', 798, 388, 26, '#ffd98a');
    text(g, 'crank taken', 798, 436, 15, '#ffe9a8');
    g.fillStyle = '#5d6d76'; g.beginPath(); g.moveTo(844, 334); g.lineTo(900, 352); g.lineTo(900, 452); g.lineTo(844, 452); g.closePath(); g.fill();
  } else {
    g.strokeStyle = '#93a5ae'; g.lineWidth = 2.5; rr(g, 750, 332, 96, 126, 8); g.stroke();
    g.fillStyle = '#c9973f'; g.beginPath(); g.arc(798, 388, 27, 0, 6.283); g.fill();
    g.strokeStyle = '#7a5a1e'; g.lineWidth = 6;
    for (let i = 0; i < 3; i++) { const a = t * 0.15 + i * 2.09; g.beginPath(); g.moveTo(798, 388); g.lineTo(798 + Math.cos(a) * 24, 388 + Math.sin(a) * 24); g.stroke(); }
    text(g, 'VAULT SAFE', 798, 440, 14, '#cfe0e8');
  }
  // keypad column, always visible
  rr(g, 856, 332, 44, 126, 6); g.fillStyle = '#10181d'; g.fill(); g.strokeStyle = '#c9973f'; g.lineWidth = 2; g.stroke();
  rr(g, 861, 338, 34, 20, 3); g.fillStyle = s.keypadError && (t % 1 < 0.5) ? '#5c1d1d' : '#0d2b1e'; g.fill();
  text(g, (s.keypadEntry || '····').padEnd(4, '·'), 878, 349, 15, '#7fe0a8');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    g.fillStyle = '#2c3a42'; g.beginPath(); g.arc(868 + c * 11, 372 + r * 21, 4.6, 0, 6.283); g.fill();
    g.fillStyle = '#ffd98a'; g.fillRect(866.5 + c * 11, 370.5 + r * 21, 3, 3);
  }
  plaque(g, 'LOCK 2 · KEYPAD SAFE', 730, 492, 188, s.safeOpen);
}
function clock(g, t) {
  rr(g, 928, 128, 84, 306, 8); g.fillStyle = '#3a2612'; g.fill(); g.strokeStyle = '#8a6d2f'; g.lineWidth = 3.5; g.stroke();
  g.fillStyle = '#efe3c2'; g.beginPath(); g.arc(970, 176, 32, 0, 6.283); g.fill();
  g.strokeStyle = '#8a6d2f'; g.lineWidth = 4; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillStyle = '#3a2a12'; g.fillRect(970 + Math.cos(a) * 25 - 1.5, 176 + Math.sin(a) * 25 - 1.5, 3, 3); }
  g.strokeStyle = '#241a05'; g.lineWidth = 4; g.beginPath(); g.moveTo(970, 176); g.lineTo(970, 154); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.moveTo(970, 176); g.lineTo(986, 184); g.stroke();
  const swing = Math.sin(t * 2.2) * 0.32;
  g.strokeStyle = '#c9973f'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(970, 232);
  g.lineTo(970 + Math.sin(swing) * 126, 232 + Math.cos(swing) * 126); g.stroke();
  g.fillStyle = '#c9973f'; g.beginPath(); g.arc(970 + Math.sin(swing) * 134, 232 + Math.cos(swing) * 134, 15, 0, 6.283); g.fill();
  text(g, 'midnight', 970, 414, 14, '#d9c493');
}
function door(g, s, t) {
  // stone arch + heavy vault door with three dial rings (LOCK 3)
  g.fillStyle = '#2a3438'; rr(g, 1024, 88, 232, 500, 18); g.fill();
  g.strokeStyle = '#57666d'; g.lineWidth = 3; g.stroke();
  if (s.escaped) {
    const grad = g.createLinearGradient(0, 96, 0, 588); grad.addColorStop(0, '#bfe0ff'); grad.addColorStop(1, '#fdf3cf');
    g.fillStyle = grad; rr(g, 1044, 104, 192, 484, 12); g.fill();
    drawSymbol(g, 'MOON', 1140, 220, 44, '#fff8dc');
    text(g, 'DAWN!', 1140, 320, 30, '#274b73'); text(g, 'you are out', 1140, 352, 17, '#274b73');
    g.fillStyle = '#3d4a52'; g.beginPath(); g.moveTo(1236, 104); g.lineTo(1272, 140); g.lineTo(1272, 588); g.lineTo(1236, 588); g.closePath(); g.fill();
    return;
  }
  const grad = g.createLinearGradient(1032, 0, 1248, 0); grad.addColorStop(0, '#41525c'); grad.addColorStop(0.5, '#5d707a'); grad.addColorStop(1, '#33424b');
  rr(g, 1040, 96, 200, 492, 14); g.fillStyle = grad; g.fill();
  g.strokeStyle = s.dialAligned ? '#7fe0a8' : '#c9973f'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#c9973f';
  for (let y = 122; y < 580; y += 46) { g.beginPath(); g.arc(1056, y, 5, 0, 6.283); g.fill(); g.beginPath(); g.arc(1224, y, 5, 0, 6.283); g.fill(); }
  text(g, 'MERIDIAN VAULT', 1140, 132, 19, '#ffd98a');
  text(g, 'three rings · one crank', 1140, 158, 14, '#cfe0e8');
  // three dial rings across the door, current symbol at the gold marker
  for (let i = 0; i < 3; i++) {
    const cx = 1086 + i * 54, cy = 238;
    g.fillStyle = '#22303a'; g.beginPath(); g.arc(cx, cy, 25, 0, 6.283); g.fill();
    g.strokeStyle = s.dialAligned ? '#7fe0a8' : '#c9973f'; g.lineWidth = 3.5; g.stroke();
    drawSymbol(g, DIAL_SYMBOLS[s.dial[i]], cx, cy, 13, s.dialAligned ? '#b8ffd2' : '#ffe9a8');
    g.fillStyle = '#ffd98a'; g.beginPath(); g.moveTo(cx - 6, cy - 36); g.lineTo(cx + 6, cy - 36); g.lineTo(cx, cy - 27); g.closePath(); g.fill();
  }
  text(g, s.dial.map(v => DIAL_SYMBOLS[v]).join(' · '), 1140, 292, 15, s.dialAligned ? '#b8ffd2' : '#cfe0e8');
  // great wheel + crank socket
  g.strokeStyle = '#c9973f'; g.lineWidth = 9; g.beginPath(); g.arc(1140, 408, 58, 0, 6.283); g.stroke();
  g.lineWidth = 7;
  for (let i = 0; i < 4; i++) { const a = (s.crankFitted ? t * 0.4 : 0.4) + i * Math.PI / 2; g.beginPath(); g.moveTo(1140, 408); g.lineTo(1140 + Math.cos(a) * 58, 408 + Math.sin(a) * 58); g.stroke(); }
  g.fillStyle = '#22303a'; g.beginPath(); g.arc(1140, 408, 19, 0, 6.283); g.fill();
  g.strokeStyle = '#ffd98a'; g.lineWidth = 3; g.stroke();
  if (s.crankFitted) drawSymbol(g, 'KEY', 1140, 408, 12, '#ffd98a');
  else text(g, '?', 1140, 409, 20, '#ffd98a');
  plaque(g, 'LOCK 3 · DIAL DOOR', 1048, 540, 184, s.escaped);
}
function props(g, s, t) {
  // telescope aimed at the window
  g.save(); g.translate(150, 452); g.rotate(-0.62);
  const tg = g.createLinearGradient(-90, 0, 90, 0); tg.addColorStop(0, '#8a6d2f'); tg.addColorStop(1, '#e0b45c');
  g.fillStyle = tg; rr(g, -92, -15, 184, 30, 12); g.fill(); g.strokeStyle = '#5d4a22'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#2e5a6b'; g.beginPath(); g.arc(92, 0, 15, 0, 6.283); g.fill();
  g.restore();
  g.strokeStyle = '#5d4023'; g.lineWidth = 7;
  [[150, 452, 96, 584], [150, 452, 204, 584], [150, 452, 150, 588]].forEach(l => { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); });
  // rug with the key corner
  g.fillStyle = '#6b2f35'; g.beginPath(); g.moveTo(352, 540); g.lineTo(728, 540); g.lineTo(756, 586); g.lineTo(324, 586); g.closePath(); g.fill();
  g.strokeStyle = '#c9973f'; g.lineWidth = 3; g.stroke();
  g.strokeStyle = 'rgba(255,217,138,.5)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(384, 550); g.lineTo(700, 550); g.lineTo(718, 578); g.lineTo(366, 578); g.closePath(); g.stroke();
  drawSymbol(g, 'STAR', 540, 563, 12, 'rgba(255,217,138,.65)');
  if (!s.foundKey) {
    const glint = 0.6 + 0.4 * Math.sin(t * 3.2);
    g.fillStyle = '#8a4249'; g.beginPath(); g.moveTo(352, 540); g.lineTo(404, 540); g.lineTo(352, 572); g.closePath(); g.fill();
    g.globalAlpha = glint; drawSymbol(g, 'KEY', 372, 556, 11, '#ffe9a8'); g.globalAlpha = 1;
  } else { g.fillStyle = '#8a4249'; g.beginPath(); g.moveTo(352, 540); g.lineTo(410, 540); g.lineTo(352, 576); g.closePath(); g.fill(); }
  // moonfern plant
  g.fillStyle = '#7a4a2e'; g.beginPath(); g.moveTo(744, 540); g.lineTo(800, 540); g.lineTo(790, 586); g.lineTo(754, 586); g.closePath(); g.fill();
  g.strokeStyle = '#3f7a4d'; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.34; g.beginPath(); g.moveTo(772, 542); g.quadraticCurveTo(772 + Math.cos(a) * 42, 542 + Math.sin(a) * 52, 772 + Math.cos(a) * 66, 542 + Math.sin(a) * 78 + 18); g.stroke(); }
  g.fillStyle = '#bfe8c8'; [[736, 486], [772, 466], [808, 490]].forEach(p => { g.beginPath(); g.arc(p[0], p[1], 4, 0, 6.283); g.fill(); });
  // candles by the safe
  [[726, 560], [838, 566]].forEach((p, i) => {
    g.fillStyle = '#efe3c2'; g.fillRect(p[0] - 6, p[1] - 26, 12, 26);
    const f = 1 + 0.18 * Math.sin(t * 13 + i * 2);
    g.fillStyle = '#ffb84d'; g.beginPath(); g.ellipse(p[0], p[1] - 34, 5, 9 * f, 0, 0, 6.283); g.fill();
    g.fillStyle = '#fff0bc'; g.beginPath(); g.ellipse(p[0], p[1] - 31, 2.4, 4.5 * f, 0, 0, 6.283); g.fill();
  });
}

export function drawRoom(g, s, t, hoverId) {
  const wall = g.createLinearGradient(0, 78, 0, 588);
  wall.addColorStop(0, '#17404a'); wall.addColorStop(0.72, '#12333d'); wall.addColorStop(1, '#0d2731');
  g.fillStyle = wall; g.fillRect(0, 78, 1280, 510);
  g.strokeStyle = 'rgba(255,233,184,.07)'; g.lineWidth = 2;
  for (let x = 32; x < 1280; x += 64) { g.beginPath(); g.moveTo(x, 78); g.lineTo(x, 500); g.stroke(); }
  g.fillStyle = '#0a1e26'; g.fillRect(0, 492, 1280, 10);
  const floor = g.createLinearGradient(0, 502, 0, 588); floor.addColorStop(0, '#4a3018'); floor.addColorStop(1, '#2c1c0c');
  g.fillStyle = floor; g.fillRect(0, 502, 1280, 86);
  g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2;
  for (let x = -80; x < 1360; x += 92) { g.beginPath(); g.moveTo(x, 502); g.lineTo(x - 34, 588); g.stroke(); }
  window_(g, t); chart(g, s, t); bookshelf(g, t); clock(g, t); props(g, s, t); desk(g, s, t); safe(g, s, t); door(g, s, t);
  const vig = g.createRadialGradient(640, 330, 320, 640, 330, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(2,10,14,.5)');
  g.fillStyle = vig; g.fillRect(0, 78, 1280, 510);
  if (hoverId && s.screen === 'play' && !s.panel) {
    const h = HOTSPOTS.find(h => h.id === hoverId);
    if (h) {
      g.strokeStyle = '#ffd98a'; g.lineWidth = 3; g.setLineDash([9, 6]); rr(g, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10); g.stroke(); g.setLineDash([]);
      const w = g.measureText(h.label).width + 90;
      const ly = h.y < 170 ? h.y + h.h + 10 : h.y - 40;
      rr(g, Math.min(1240 - w, Math.max(16, h.x + h.w / 2 - w / 2)), ly, w, 30, 8);
      g.fillStyle = 'rgba(16,26,32,.94)'; g.fill(); g.strokeStyle = '#c9973f'; g.lineWidth = 2; g.stroke();
      text(g, '▸ ' + h.label, Math.min(1240 - w, Math.max(16, h.x + h.w / 2 - w / 2)) + w / 2, ly + 16, 17, '#ffe9a8');
    }
  }
}
