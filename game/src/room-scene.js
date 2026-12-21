// room-scene.js — draws the one astronomer-vault room of Meridian Vault:
// arched moon window, telescope, gilt-spine bookshelf, star-chart mural with
// the clue in plain sight, desk with LOCK 1 drawer, globe, grandfather clock,
// keypad safe (LOCK 2) and the three-ring dial vault door (LOCK 3).
// Everything is procedural canvas art: gradients, wood grain, rug pattern,
// glows, dust motes and candle flames. No image assets, no network.

import {
  INK, GOLD, roundedRect, fillRounded, verticalGradient, radialGlow,
  drawText, seededRandom, drawDustMotes, drawCandleFlame, drawLockTag,
  drawHoverLabel,
} from './particles-and-light.js';
import { DIAL_SYMBOLS } from './puzzle-chain.js';

// Clickable rectangles, keyed by hotspot id (see puzzle-chain HOTSPOTS).
export const HOTSPOT_RECTS = {
  rug:       { x: 248, y: 532, w: 156, h: 60 },
  drawer:    { x: 462, y: 446, w: 196, h: 92 },
  matchbox:  { x: 468, y: 372, w: 74, h: 38 },
  bookshelf: { x: 188, y: 132, w: 204, h: 346 },
  mural:     { x: 412, y: 132, w: 336, h: 254 },
  telescope: { x: 56,  y: 378, w: 248, h: 200 },
  globe:     { x: 714, y: 390, w: 128, h: 188 },
  candles:   { x: 628, y: 318, w: 80, h: 92 },
  clock:     { x: 764, y: 132, w: 88, h: 262 },
  window:    { x: 34,  y: 132, w: 136, h: 262 },
  lamp:      { x: 404, y: 322, w: 66, h: 88 },
  papers:    { x: 546, y: 376, w: 82, h: 34 },
  safe:      { x: 868, y: 196, w: 144, h: 196 },
  door:      { x: 1028, y: 126, w: 224, h: 466 },
};

export function drawSymbol(ctx, symbol, x, y, r, color = GOLD) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.16);
  ctx.lineCap = 'round';
  if (symbol === 'MOON') {
    // True crescent: outer disc minus an offset disc (even-odd fill).
    ctx.beginPath();
    ctx.arc(x, y, r * 0.88, 0, Math.PI * 2);
    ctx.arc(x + r * 0.48, y - r * 0.22, r * 0.74, 0, Math.PI * 2);
    ctx.fill('evenodd');
  } else if (symbol === 'STAR') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'COMET') {
    ctx.beginPath();
    ctx.arc(x + r * 0.42, y - r * 0.42, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    for (const off of [-0.45, 0, 0.45]) {
      ctx.beginPath();
      ctx.moveTo(x + r * 0.25, y - r * 0.25 + off * r * 0.4);
      ctx.quadraticCurveTo(x - r * 0.3, y + r * 0.25 + off * r,
        x - r * 0.95, y + r * 0.8 + off * r * 0.7);
      ctx.stroke();
    }
  } else if (symbol === 'EYE') {
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.quadraticCurveTo(x, y - r * 1.05, x + r, y);
    ctx.quadraticCurveTo(x, y + r * 1.05, x - r, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
  } else if (symbol === 'WAVE') {
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const px = x - r + (i / 24) * r * 2;
      const py = y + Math.sin((i / 24) * Math.PI * 3) * r * 0.42;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (symbol === 'KEY') {
    ctx.beginPath();
    ctx.arc(x - r * 0.42, y - r * 0.3, r * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - r * 0.12, y);
    ctx.lineTo(x + r * 0.85, y + r * 0.85);
    ctx.moveTo(x + r * 0.5, y + r * 0.5);
    ctx.lineTo(x + r * 0.85, y + r * 0.3);
    ctx.moveTo(x + r * 0.72, y + r * 0.72);
    ctx.lineTo(x + r, y + r * 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

function woodPanel(ctx, x, y, w, h, base = '#5a3a20', dark = '#3c2513') {
  fillRounded(ctx, x, y, w, h, 6, verticalGradient(ctx, y, y + h, [[0, base], [1, dark]]),
    'rgba(0,0,0,0.55)', 2);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,205,140,0.13)';
  ctx.lineWidth = 1.4;
  const rand = seededRandom(Math.floor(x + y));
  for (let i = 0; i < Math.floor(h / 13); i++) {
    const gy = y + 7 + i * 13 + rand() * 4;
    ctx.beginPath();
    ctx.moveTo(x + 5, gy);
    ctx.bezierCurveTo(x + w * 0.3, gy + rand() * 5 - 2.5,
      x + w * 0.7, gy + rand() * 5 - 2.5, x + w - 5, gy);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWallAndFloor(ctx, state) {
  const wall = verticalGradient(ctx, 118, 592, [
    [0, state.doorOpen ? '#274b4a' : '#173e46'],
    [0.72, '#102f38'],
    [1, '#0a222a'],
  ]);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 118, 1280, 474);
  // Wall panel mouldings.
  ctx.save();
  ctx.strokeStyle = 'rgba(232,184,75,0.16)';
  ctx.lineWidth = 2;
  for (let x = 16; x < 1280; x += 158) {
    roundedRect(ctx, x, 130, 138, 348, 10);
    ctx.stroke();
  }
  ctx.restore();
  // Wainscot rail + floorboards.
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(0, 486, 1280, 10);
  const floor = verticalGradient(ctx, 496, 592, [[0, '#4a3018'], [1, '#2a1a0c']]);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 496, 1280, 96);
  ctx.save();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let x = -120; x < 1400; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x + 60, 496);
    ctx.lineTo(x, 592);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,205,140,0.10)';
  for (const y of [516, 540, 566]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  ctx.restore();
  // Moonbeam from the window across the floor.
  ctx.save();
  ctx.globalAlpha = state.doorOpen ? 0.10 : 0.20;
  const beam = ctx.createLinearGradient(90, 180, 430, 592);
  beam.addColorStop(0, 'rgba(190,220,255,0.85)');
  beam.addColorStop(1, 'rgba(190,220,255,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(56, 210); ctx.lineTo(152, 190);
  ctx.lineTo(470, 592); ctx.lineTo(215, 592);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMoonWindow(ctx, t) {
  const { x, y, w, h } = HOTSPOT_RECTS.window;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 68);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 68);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  const sky = verticalGradient(ctx, y, y + h, [[0, '#0a1e3e'], [0.7, '#14335e'], [1, '#1d4a72']]);
  ctx.fillStyle = sky;
  ctx.fill();
  ctx.clip();
  const rand = seededRandom(31);
  for (let i = 0; i < 46; i++) {
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    ctx.fillStyle = '#eaf2ff';
    ctx.beginPath();
    ctx.arc(x + rand() * w, y + rand() * h, 0.8 + rand() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  radialGlow(ctx, x + 92, y + 66, 74, 'rgba(220,235,255,0.8)', 0.75);
  ctx.fillStyle = '#f4ecd2';
  ctx.beginPath(); ctx.arc(x + 92, y + 66, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(180,170,140,0.55)';
  for (const [cx, cy, cr] of [[82, 54, 6], [102, 78, 8], [90, 84, 4.5]]) {
    ctx.beginPath(); ctx.arc(x + cx, y + cy, cr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Frame + mullions + sill.
  ctx.save();
  ctx.strokeStyle = '#6b4a26';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 68);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 68);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 4); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + 120); ctx.lineTo(x + w, y + 120);
  ctx.moveTo(x, y + 196); ctx.lineTo(x + w, y + 196);
  ctx.stroke();
  ctx.fillStyle = '#54381c';
  ctx.fillRect(x - 8, y + h, w + 16, 12);
  ctx.restore();
}

const BOOK_COLORS = ['#7a2e2e', '#274e6d', '#2e5d43', '#6d4a1f', '#4a2e5d',
  '#8a5a24', '#33565e', '#71384a', '#3f6212', '#5d3a1a'];

function drawBookshelf(ctx, state) {
  const { x, y, w, h } = HOTSPOT_RECTS.bookshelf;
  woodPanel(ctx, x, y, w, h, '#4e3319', '#2e1c0d');
  fillRounded(ctx, x + 10, y + 10, w - 20, h - 20, 4, '#1d1208', 'rgba(232,184,75,0.35)', 1.5);
  const shelfRows = [y + 108, y + 216, y + 324];
  const rand = seededRandom(1234);
  shelfRows.forEach((shelfY, row) => {
    let bx = x + 18;
    let bookIndex = 0;
    while (bx < x + w - 34) {
      const isGilt = row === 1 && [2, 5, 8].includes(bookIndex);
      const bw = isGilt ? 25 : 17 + rand() * 13;
      const bh = 72 + rand() * 24;
      const color = isGilt ? '#c9971c' : BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)];
      const top = shelfY - bh;
      fillRounded(ctx, bx, top, bw, bh, 3,
        verticalGradient(ctx, top, shelfY, [[0, color], [1, 'rgba(0,0,0,0.55)']]),
        isGilt ? GOLD : 'rgba(0,0,0,0.5)', isGilt ? 2.4 : 1.2);
      ctx.fillStyle = isGilt ? '#ffe9a8' : 'rgba(243,229,195,0.65)';
      ctx.fillRect(bx + 3, top + 9, bw - 6, 2.4);
      ctx.fillRect(bx + 3, shelfY - 13, bw - 6, 2.4);
      if (isGilt) {
        const symbol = ['MOON', 'STAR', 'COMET'][[2, 5, 8].indexOf(bookIndex)];
        drawSymbol(ctx, symbol, bx + bw / 2, top + bh / 2, 9.5, '#fff6d8');
      } else if (rand() > 0.55) {
        drawSymbol(ctx, ['STAR', 'MOON', 'EYE'][Math.floor(rand() * 3)],
          bx + bw / 2, top + bh / 2, 5.5, 'rgba(243,229,195,0.5)');
      }
      bx += bw + 2.5;
      bookIndex += 1;
    }
    ctx.fillStyle = '#5f3f1e';
    ctx.fillRect(x + 12, shelfY, w - 24, 9);
    ctx.fillStyle = 'rgba(255,205,140,0.25)';
    ctx.fillRect(x + 12, shelfY, w - 24, 2);
  });
  if (state.bookmarkFound) {
    // The bookmark's empty slot still glows faintly.
    radialGlow(ctx, x + w / 2, y + 168, 60, 'rgba(255,200,80,0.35)', 0.4);
  }
}

function drawStarChartMural(ctx, state, t) {
  const { x, y, w, h } = HOTSPOT_RECTS.mural;
  fillRounded(ctx, x - 6, y - 6, w + 12, h + 12, 12, '#6b4a26', GOLD, 2.5);
  const chart = verticalGradient(ctx, y, y + h, [[0, '#10294e'], [0.6, '#16365f'], [1, '#0d2242']]);
  fillRounded(ctx, x, y, w, h, 8, chart, null);
  ctx.save();
  roundedRect(ctx, x, y, w, h, 8);
  ctx.clip();
  const rand = seededRandom(2026);
  for (let i = 0; i < 130; i++) {
    ctx.globalAlpha = 0.25 + rand() * 0.75;
    ctx.fillStyle = rand() > 0.85 ? '#ffe9a8' : '#dbe9ff';
    ctx.beginPath();
    ctx.arc(x + rand() * w, y + rand() * h, 0.7 + rand() * 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Orbit rings + faint constellation web.
  ctx.strokeStyle = 'rgba(160,195,255,0.28)';
  ctx.lineWidth = 1.4;
  for (const r of [52, 88, 124]) {
    ctx.beginPath();
    ctx.ellipse(x + w * 0.52, y + h * 0.56, r * 1.35, r * 0.72, -0.32, 0, Math.PI * 2);
    ctx.stroke();
  }
  // The Meridian Line: four bright numbered stars, west to east.
  const meridian = [
    { px: x + 62, py: y + 196, n: '4' },
    { px: x + 138, py: y + 128, n: '7' },
    { px: x + 218, py: y + 168, n: '2' },
    { px: x + 292, py: y + 84, n: '9' },
  ];
  ctx.strokeStyle = state.muralRead ? 'rgba(255,215,106,0.95)' : 'rgba(190,215,255,0.55)';
  ctx.lineWidth = state.muralRead ? 3 : 2;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  meridian.forEach((s, i) => (i === 0 ? ctx.moveTo(s.px, s.py) : ctx.lineTo(s.px, s.py)));
  ctx.stroke();
  ctx.setLineDash([]);
  for (const s of meridian) {
    const pulse = 1 + Math.sin(t * 2.4 + s.px) * 0.08;
    radialGlow(ctx, s.px, s.py, 34 * pulse, 'rgba(255,215,106,0.75)', state.muralRead ? 0.85 : 0.4);
    drawSymbol(ctx, 'STAR', s.px, s.py, 15 * pulse, '#ffe9a8');
    if (state.muralRead) {
      ctx.fillStyle = '#e8b84b';
      ctx.beginPath(); ctx.arc(s.px + 19, s.py - 19, 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7a5510'; ctx.lineWidth = 2; ctx.stroke();
      drawText(ctx, s.n, s.px + 19, s.py - 18, {
        font: '700 19px Georgia, serif', color: '#2a1c05', align: 'center',
      });
    } else {
      drawText(ctx, '?', s.px + 19, s.py - 19, {
        font: '700 17px Georgia, serif', color: 'rgba(219,233,255,0.75)', align: 'center',
      });
    }
  }
  // Small comet sketch in the corner.
  drawSymbol(ctx, 'COMET', x + 42, y + h - 36, 15, 'rgba(255,233,168,0.9)');
  drawSymbol(ctx, 'MOON', x + w - 40, y + h - 34, 13, 'rgba(219,233,255,0.8)');
  ctx.restore();
  drawText(ctx, '\u2605 STAR CHART \u00b7 THE MERIDIAN LINE \u2605', x + w / 2, y + 24, {
    font: '700 19px Georgia, serif', color: '#ffe9b0', align: 'center', shadow: true,
  });
}

function drawGrandfatherClock(ctx, t) {
  const { x, y, w } = HOTSPOT_RECTS.clock;
  woodPanel(ctx, x, y, w, 346, '#54381c', '#33200f');
  fillRounded(ctx, x + 8, y + 8, w - 16, 330, 6, '#20140a', 'rgba(232,184,75,0.4)', 1.5);
  // Face.
  const cx = x + w / 2;
  const cy = y + 58;
  ctx.fillStyle = '#f0e3c0';
  ctx.beginPath(); ctx.arc(cx, cy, 35, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#3a2a12';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.sin(a) * 27, cy - Math.cos(a) * 27, i % 3 === 0 ? 2.6 : 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#2a1c05';
  ctx.lineCap = 'round';
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 21); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 3, cy - 29); ctx.stroke();
  ctx.fillStyle = '#7a5510';
  ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
  // Glass trunk, weights and swinging pendulum.
  fillRounded(ctx, x + 16, y + 112, w - 32, 196, 8, 'rgba(140,190,220,0.13)',
    'rgba(232,184,75,0.45)', 1.5);
  ctx.fillStyle = '#8a6414';
  ctx.fillRect(x + 24, y + 150, 9, 58);
  ctx.fillRect(x + w - 33, y + 168, 9, 58);
  const swing = Math.sin(t * 2.1) * 0.30;
  const px = cx + Math.sin(swing) * 126;
  const py = y + 128 + Math.cos(swing) * 126;
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(cx, y + 128); ctx.lineTo(px, py); ctx.stroke();
  const bob = ctx.createRadialGradient(px - 5, py - 5, 2, px, py, 19);
  bob.addColorStop(0, '#ffe9a8'); bob.addColorStop(1, '#9a742a');
  ctx.fillStyle = bob;
  ctx.beginPath(); ctx.arc(px, py, 18, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6d5010'; ctx.lineWidth = 2; ctx.stroke();
  drawText(ctx, 'midnight', cx, y + 330, {
    font: 'italic 600 14px Georgia, serif', color: '#d8c493', align: 'center',
  });
}

function drawKeypadSafe(ctx, state, t) {
  const { x, y, w, h } = HOTSPOT_RECTS.safe;
  // Cabinet the safe sits on.
  woodPanel(ctx, x - 6, y + h, w + 12, 186, '#4e3319', '#2e1c0d');
  fillRounded(ctx, x + 12, y + h + 22, w - 24, 62, 5, 'rgba(0,0,0,0.28)', 'rgba(232,184,75,0.3)', 1.5);
  fillRounded(ctx, x + 12, y + h + 98, w - 24, 62, 5, 'rgba(0,0,0,0.28)', 'rgba(232,184,75,0.3)', 1.5);
  drawSymbol(ctx, 'STAR', x + w / 2, y + h + 53, 13, 'rgba(232,184,75,0.55)');
  drawSymbol(ctx, 'MOON', x + w / 2, y + h + 129, 12, 'rgba(232,184,75,0.55)');
  // Safe body.
  const shake = state.keypadShake > 0 ? Math.sin(t * 70) * 3 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  fillRounded(ctx, x, y, w, h, 12,
    verticalGradient(ctx, y, y + h, [[0, '#3d5a66'], [0.5, '#2c454f'], [1, '#1c3038']]),
    GOLD, 2.5);
  if (state.safeOpen) {
    fillRounded(ctx, x + 14, y + 14, w - 62, h - 28, 8, '#0a161c', 'rgba(127,215,154,0.7)', 2);
    radialGlow(ctx, x + 52, y + h / 2, 56, 'rgba(127,215,154,0.4)', 0.6);
    drawText(ctx, 'OPEN', x + 52, y + h / 2 - 14, {
      font: '700 20px Georgia, serif', color: '#a8e6bb', align: 'center',
    });
    drawText(ctx, 'gear taken', x + 52, y + h / 2 + 14, {
      font: 'italic 600 14px Georgia, serif', color: '#c9d8ce', align: 'center',
    });
    // Ajar door slab.
    fillRounded(ctx, x + w - 40, y + 8, 30, h - 16, 6, '#33525e', GOLD, 2);
  } else {
    fillRounded(ctx, x + 12, y + 12, w - 58, h - 24, 9, 'rgba(255,255,255,0.06)',
      'rgba(232,184,75,0.55)', 2);
    // Spoked wheel.
    const cx = x + 49;
    const cy = y + 76;
    ctx.strokeStyle = '#d8a83e';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 6;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30);
      ctx.stroke();
    }
    ctx.fillStyle = '#e8b84b';
    ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill();
    drawText(ctx, 'VAULT SAFE', cx, y + 140, {
      font: '700 16px Georgia, serif', color: INK, align: 'center', shadow: true,
    });
    drawText(ctx, 'four digits', cx, y + 162, {
      font: 'italic 600 13.5px Georgia, serif', color: '#b9cdd4', align: 'center',
    });
    // Keypad strip with display dots.
    const kx = x + w - 40;
    fillRounded(ctx, kx, y + 14, 30, h - 28, 7, '#101e26', 'rgba(232,184,75,0.7)', 2);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i < state.keypadEntry.length ? '#7fd79a' : 'rgba(127,215,154,0.25)';
      ctx.beginPath();
      ctx.arc(kx + 8 + i * 5.5, y + 30, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        fillRounded(ctx, kx + 4 + col * 8.5, y + 46 + row * 30, 6.5, 20, 3,
          '#274b57', 'rgba(243,229,195,0.35)', 1);
      }
    }
  }
  ctx.restore();
}

function drawDialVaultDoor(ctx, state, t) {
  const { x, y, w, h } = HOTSPOT_RECTS.door;
  fillRounded(ctx, x - 8, y - 6, w + 16, h + 6, 18, '#24333c', GOLD, 3);
  if (state.doorOpen) {
    // Dawn pouring through the open doorway.
    const dawn = verticalGradient(ctx, y, y + h, [
      [0, '#ffe9b0'], [0.45, '#ffb45e'], [0.8, '#e87a4a'], [1, '#8a4a3a'],
    ]);
    fillRounded(ctx, x + 8, y + 10, w - 16, h - 20, 14, dawn, null);
    ctx.save();
    roundedRect(ctx, x + 8, y + 10, w - 16, h - 20, 14);
    ctx.clip();
    radialGlow(ctx, x + w / 2, y + 190, 150, 'rgba(255,246,200,0.95)', 0.9);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 196, 44, 0, Math.PI * 2); ctx.fill();
    // Observatory roof silhouette + birds.
    ctx.fillStyle = 'rgba(58,32,28,0.9)';
    ctx.beginPath();
    ctx.moveTo(x, y + h - 96);
    ctx.lineTo(x + 70, y + h - 140);
    ctx.lineTo(x + 150, y + h - 118);
    ctx.lineTo(x + w, y + h - 152);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(58,32,28,0.9)';
    ctx.lineWidth = 2.6;
    for (const [bx, by, s] of [[52, 96, 11], [92, 72, 8], [158, 110, 9]]) {
      ctx.beginPath();
      ctx.moveTo(x + bx - s, y + by);
      ctx.quadraticCurveTo(x + bx - s / 2, y + by - s * 0.7, x + bx, y + by);
      ctx.quadraticCurveTo(x + bx + s / 2, y + by - s * 0.7, x + bx + s, y + by);
      ctx.stroke();
    }
    ctx.restore();
    // The swung-open slab, edge-on at the left.
    fillRounded(ctx, x - 2, y + 16, 34, h - 32, 8,
      verticalGradient(ctx, y, y + h, [[0, '#4a6572'], [1, '#2c454f']]), GOLD, 2.5);
    return;
  }
  const steel = verticalGradient(ctx, y, y + h, [[0, '#46626f'], [0.5, '#334e5a'], [1, '#223842']]);
  fillRounded(ctx, x + 6, y + 8, w - 12, h - 16, 14, steel, 'rgba(232,184,75,0.75)', 2.5);
  // Rivets around the rim.
  ctx.fillStyle = '#c9a24d';
  for (let i = 0; i < 9; i++) {
    const ry = y + 34 + i * ((h - 68) / 8);
    for (const rx of [x + 22, x + w - 22]) {
      ctx.beginPath(); ctx.arc(rx, ry, 4.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  drawText(ctx, 'MERIDIAN VAULT', x + w / 2, y + 40, {
    font: '700 21px Georgia, serif', color: '#ffe9b0', align: 'center', shadow: true,
  });
  drawText(ctx, 'three rings \u00b7 one crank', x + w / 2, y + 64, {
    font: 'italic 600 14.5px Georgia, serif', color: '#c4d6dd', align: 'center',
  });
  // Three symbol rings showing the current dial.
  const ringY = y + 132;
  state.dial.forEach((symbolIndex, ring) => {
    const cx = x + 46 + ring * 66;
    ctx.fillStyle = '#16262e';
    ctx.beginPath(); ctx.arc(cx, ringY, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(232,184,75,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, ringY, 24, 0, Math.PI * 2); ctx.stroke();
    drawSymbol(ctx, DIAL_SYMBOLS[symbolIndex], cx, ringY, 15, '#ffe9a8');
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.moveTo(cx - 7, ringY - 42); ctx.lineTo(cx + 7, ringY - 42); ctx.lineTo(cx, ringY - 33);
    ctx.closePath(); ctx.fill();
  });
  drawText(ctx, state.dial.map((i) => DIAL_SYMBOLS[i]).join(' \u00b7 '), x + w / 2, ringY + 52, {
    font: '700 16px Georgia, serif', color: INK, align: 'center', shadow: true,
  });
  // Great crank wheel / empty socket.
  const cx = x + w / 2;
  const cy = y + 318;
  ctx.strokeStyle = '#d8a83e';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.arc(cx, cy, 72, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 10;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4 + (state.gearOiled ? Math.sin(t * 1.4) * 0.04 : 0);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 72, cy + Math.sin(a) * 72);
    ctx.stroke();
  }
  if (state.gearFitted) {
    // Fitted crank gear with teeth; rust-brown until oiled.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = state.gearOiled ? '#e8b84b' : '#8a5a34';
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i / 8) * Math.PI * 2);
      ctx.fillRect(-6, -34, 12, 15);
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1c05';
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawText(ctx, state.gearOiled ? 'crank oiled \u2014 ready' : 'crank fitted \u00b7 RUSTED', cx, cy + 102, {
      font: '700 14.5px Georgia, serif',
      color: state.gearOiled ? '#a8e6bb' : '#ffb37a', align: 'center', shadow: true,
    });
  } else {
    ctx.fillStyle = '#101e26';
    ctx.beginPath(); ctx.arc(cx, cy, 23, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(232,184,75,0.8)'; ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
    drawText(ctx, '?', cx, cy + 1, {
      font: '700 24px Georgia, serif', color: '#ffd98a', align: 'center',
    });
    drawText(ctx, 'empty crank socket', cx, cy + 102, {
      font: 'italic 600 14.5px Georgia, serif', color: '#c4d6dd', align: 'center',
    });
  }
}

function drawDeskAndDrawer(ctx, state, t) {
  const deskX = 398;
  const deskY = 404;
  const deskW = 314;
  // Desk body + legs.
  woodPanel(ctx, deskX, deskY + 14, deskW, 150, '#5f3f1e', '#3a2410');
  ctx.fillStyle = '#2e1c0d';
  ctx.fillRect(deskX + 10, deskY + 164, 16, 14);
  ctx.fillRect(deskX + deskW - 26, deskY + 164, 16, 14);
  // Side cupboards with star inlay.
  for (const sx of [deskX + 14, deskX + deskW - 74]) {
    fillRounded(ctx, sx, deskY + 44, 60, 104, 6, 'rgba(0,0,0,0.25)', 'rgba(232,184,75,0.35)', 1.5);
    drawSymbol(ctx, 'STAR', sx + 30, deskY + 96, 12, 'rgba(232,184,75,0.6)');
  }
  // The LOCK 1 drawer, centre front.
  const d = HOTSPOT_RECTS.drawer;
  if (state.drawerOpen) {
    // Pulled-out drawer box with green velvet lining.
    fillRounded(ctx, d.x - 8, d.y + 16, d.w + 16, d.h - 6, 7, '#6b4a26', GOLD, 2.5);
    fillRounded(ctx, d.x + 4, d.y + 26, d.w - 8, d.h - 30, 5, '#173f2e', 'rgba(127,215,154,0.6)', 1.5);
    drawText(ctx, '\u2726 lens + journal found \u2726', d.x + d.w / 2, d.y + 52, {
      font: '700 17px Georgia, serif', color: '#ffe9b0', align: 'center',
    });
    drawText(ctx, 'drawer open', d.x + d.w / 2, d.y + 76, {
      font: 'italic 600 13.5px Georgia, serif', color: '#a8cbb2', align: 'center',
    });
  } else {
    fillRounded(ctx, d.x, d.y, d.w, d.h, 7,
      verticalGradient(ctx, d.y, d.y + d.h, [[0, '#6f4b24'], [1, '#4a2f14']]), GOLD, 2.5);
    fillRounded(ctx, d.x + 12, d.y + 12, d.w - 24, d.h - 24, 5, null, 'rgba(255,220,150,0.35)', 1.5);
    // Handle + keyhole.
    ctx.strokeStyle = '#e8b84b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(d.x + d.w / 2, d.y + 34, 20, Math.PI * 0.08, Math.PI * 0.92);
    ctx.stroke();
    ctx.fillStyle = '#1c1206';
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 66, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(d.x + d.w / 2 - 2.6, d.y + 66, 5.2, 11);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 66, 9.5, 0, Math.PI * 2); ctx.stroke();
  }
  // LOCK 1 tag is drawn in the top label layer (drawRoom).
  // Desktop slab.
  woodPanel(ctx, deskX - 10, deskY, deskW + 20, 18, '#77552c', '#4e3319');
  // Banker's lamp.
  const lampX = 437;
  radialGlow(ctx, lampX, 356, 86, 'rgba(140,255,180,0.35)', 0.5 + Math.sin(t * 7) * 0.04);
  ctx.strokeStyle = '#8a6414';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(lampX, deskY); ctx.lineTo(lampX, 366); ctx.stroke();
  ctx.fillStyle = '#8a6414';
  ctx.beginPath(); ctx.ellipse(lampX, deskY + 2, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
  const shade = ctx.createLinearGradient(lampX - 34, 330, lampX + 34, 368);
  shade.addColorStop(0, '#2e7d52'); shade.addColorStop(0.5, '#46a86e'); shade.addColorStop(1, '#1f5c3a');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(lampX - 36, 368);
  ctx.quadraticCurveTo(lampX - 34, 330, lampX, 328);
  ctx.quadraticCurveTo(lampX + 34, 330, lampX + 36, 368);
  ctx.quadraticCurveTo(lampX, 378, lampX - 36, 368);
  ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  // Matchbox (until taken) + inkwell.
  if (!state.inventory.includes('matchbox')) {
    fillRounded(ctx, 478, 382, 52, 22, 4, '#a83a2e', '#ffd98a', 2);
    drawText(ctx, 'MATCHES', 504, 394, {
      font: '700 11.5px Georgia, serif', color: '#ffe9b0', align: 'center',
    });
  }
  ctx.fillStyle = '#16262e';
  ctx.beginPath(); ctx.ellipse(556, 396, 13, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 1.6; ctx.stroke();
  // Star papers.
  ctx.save();
  ctx.translate(587, 392);
  ctx.rotate(-0.06);
  fillRounded(ctx, -38, -13, 76, 26, 3, '#e8dcbc', 'rgba(90,70,40,0.7)', 1.5);
  ctx.strokeStyle = 'rgba(70,90,140,0.75)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-30, -6 + i * 7);
    ctx.bezierCurveTo(-10, -10 + i * 7, 12, -2 + i * 7, 30, -6 + i * 7);
    ctx.stroke();
  }
  drawSymbol(ctx, 'COMET', 22, -2, 7, '#a83a2e');
  ctx.restore();
  // Two tall candles on the desk's right end.
  for (const [cx, ch] of [[648, 58], [684, 44]]) {
    ctx.fillStyle = '#8a6414';
    ctx.beginPath(); ctx.ellipse(cx, deskY + 1, 17, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(cx - 3, deskY - 8, 6, 9);
    const wax = ctx.createLinearGradient(cx - 9, 0, cx + 9, 0);
    wax.addColorStop(0, '#d8c9a3'); wax.addColorStop(0.5, '#f6ecd2'); wax.addColorStop(1, '#c4b28a');
    ctx.fillStyle = wax;
    fillRounded(ctx, cx - 9, deskY - 8 - ch, 18, ch, 5, wax, 'rgba(120,95,55,0.6)', 1.2);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(cx - 3, deskY - 8 - ch + 12, 2.6, 9, 0, 0, Math.PI * 2); ctx.fill();
    if (state.candlesLit) {
      drawCandleFlame(ctx, cx, deskY - 12 - ch, t, 1.35);
    } else {
      ctx.strokeStyle = '#3a2a12';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, deskY - 8 - ch);
      ctx.quadraticCurveTo(cx + 3, deskY - 16 - ch, cx + 1, deskY - 21 - ch);
      ctx.stroke();
    }
  }
  if (state.candlesLit) radialGlow(ctx, 666, 352, 130, 'rgba(255,180,80,0.5)', 0.5);
}

function drawTelescope(ctx, state, t) {
  const pivotX = 196;
  const pivotY = 486;
  // Tripod legs.
  ctx.strokeStyle = '#4e3319';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (const [fx, fy] of [[118, 578], [196, 584], [272, 578]]) {
    ctx.beginPath(); ctx.moveTo(pivotX, pivotY); ctx.lineTo(fx, fy); ctx.stroke();
  }
  ctx.strokeStyle = '#8a6414';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(142, 540); ctx.lineTo(250, 540); ctx.stroke();
  // Brass tube aimed up-left at the moon window.
  ctx.save();
  ctx.translate(pivotX, pivotY - 14);
  ctx.rotate(-0.62);
  const tube = ctx.createLinearGradient(0, -17, 0, 17);
  tube.addColorStop(0, '#e8c268'); tube.addColorStop(0.45, '#b98a34'); tube.addColorStop(1, '#7a5510');
  fillRounded(ctx, -118, -16, 196, 32, 12, tube, '#5d430c', 2);
  fillRounded(ctx, -138, -20, 26, 40, 8, '#8a6414', '#5d430c', 2);
  ctx.fillStyle = '#bfe0ff';
  ctx.beginPath(); ctx.ellipse(-136, 0, 6, 15, 0, 0, Math.PI * 2); ctx.fill();
  const glint = 0.55 + 0.45 * Math.sin(t * 2.2);
  radialGlow(ctx, -136, 0, 30, 'rgba(190,225,255,0.8)', glint * 0.7);
  fillRounded(ctx, 62, -11, 34, 22, 7, '#6d5010', '#4a3608', 2);
  ctx.fillStyle = '#2a1c05';
  ctx.beginPath(); ctx.ellipse(98, 0, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
  for (const ringX of [-84, -18, 44]) {
    ctx.fillStyle = '#5d430c';
    ctx.fillRect(ringX, -18, 8, 36);
  }
  ctx.restore();
  // Mount + finder scope.
  ctx.fillStyle = '#8a6414';
  ctx.beginPath(); ctx.arc(pivotX, pivotY - 8, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d430c'; ctx.lineWidth = 2.5; ctx.stroke();
  if (state.telescopeSeen) {
    drawText(ctx, 'comet sighted \u2604', pivotX, 584, {
      font: 'italic 700 13.5px Georgia, serif', color: '#ffd98a', align: 'center', shadow: true,
    });
  }
}

function drawGlobe(ctx, state) {
  const cx = 778;
  const cy = 452;
  const r = 54;
  // Stand.
  ctx.strokeStyle = '#6d5010';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx, cy + r - 4); ctx.lineTo(cx, 560); ctx.stroke();
  ctx.fillStyle = '#4e3319';
  ctx.beginPath(); ctx.ellipse(cx, 568, 46, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  // Meridian half-ring.
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, r + 9, r + 9, 0.42, Math.PI * 0.72, Math.PI * 1.95);
  ctx.stroke();
  // Sphere with painted continents.
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const sea = ctx.createRadialGradient(cx - 18, cy - 20, 8, cx, cy, r + 8);
  sea.addColorStop(0, '#3f7d9e'); sea.addColorStop(0.6, '#265a78'); sea.addColorStop(1, '#173e56');
  ctx.fillStyle = sea;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.fillStyle = '#c2a15c';
  const blobs = [[-30, -22, 20, 13], [-8, 8, 24, 16], [24, -30, 16, 11],
    [30, 18, 14, 18], [-38, 22, 13, 10], [6, -42, 15, 9]];
  for (const [bx, by, bw, bh] of blobs) {
    ctx.beginPath();
    ctx.ellipse(cx + bx, cy + by, bw, bh, bx * 0.02, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(230,240,255,0.4)';
  ctx.lineWidth = 1.3;
  for (const off of [-32, -16, 0, 16, 32]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy + off, r, r * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (state.globeOpen) {
    // Hollow interior revealed along the equator.
    ctx.fillStyle = 'rgba(10,20,26,0.88)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 6, r - 4, 17, 0, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 6, r - 4, 17, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#8a6414';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  drawText(ctx, state.globeOpen ? 'hollow globe' : 'the globe', cx, 530, {
    font: 'italic 700 13px Georgia, serif', color: '#d8e4e8', align: 'center', shadow: true,
  });
}

function drawRug(ctx, state, t) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(300, 544); ctx.lineTo(952, 544);
  ctx.lineTo(1012, 592); ctx.lineTo(238, 592);
  ctx.closePath();
  const rug = verticalGradient(ctx, 544, 592, [[0, '#6d2436'], [1, '#4a1624']]);
  ctx.fillStyle = rug;
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = 'rgba(232,184,75,0.75)';
  ctx.lineWidth = 3;
  ctx.strokeRect(262, 550, 724, 38);
  ctx.strokeStyle = 'rgba(232,184,75,0.4)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(282, 556, 684, 27);
  // Diamond pattern row.
  for (let i = 0; i < 13; i++) {
    const dx = 330 + i * 50;
    ctx.save();
    ctx.translate(dx, 569);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = i % 2 ? 'rgba(255,217,138,0.8)' : 'rgba(140,200,220,0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-8, -8, 16, 16);
    ctx.restore();
    drawSymbol(ctx, 'STAR', dx, 569, 4.5, 'rgba(255,233,168,0.85)');
  }
  ctx.restore();
  // Curled corner — the hiding place.
  ctx.save();
  if (!state.rugLifted) {
    const glint = 0.5 + 0.5 * Math.sin(t * 3.1);
    radialGlow(ctx, 322, 562, 42, 'rgba(255,215,106,0.8)', 0.35 + glint * 0.4);
    ctx.beginPath();
    ctx.moveTo(252, 592); ctx.lineTo(356, 592); ctx.lineTo(300, 540);
    ctx.closePath();
    ctx.fillStyle = '#8a3049';
    ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.stroke();
    // Brass key peeking out.
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(316, 574, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(322, 580); ctx.lineTo(342, 588); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(336, 586); ctx.lineTo(340, 580); ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(252, 592); ctx.lineTo(356, 592); ctx.lineTo(302, 546);
    ctx.closePath();
    ctx.fillStyle = '#571c2c';
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,184,75,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}

export function drawRoom(ctx, state, t, hoverId) {
  drawWallAndFloor(ctx, state);
  drawMoonWindow(ctx, t);
  drawBookshelf(ctx, state);
  drawStarChartMural(ctx, state, t);
  drawGrandfatherClock(ctx, t);
  drawKeypadSafe(ctx, state, t);
  drawDialVaultDoor(ctx, state, t);
  drawRug(ctx, state, t);
  drawDeskAndDrawer(ctx, state, t);
  drawGlobe(ctx, state);
  drawTelescope(ctx, state, t);
  drawDustMotes(ctx, t, { x: 40, y: 140, w: 980, h: 430 });
  // Top label layer: lock tags and clue captions always read, never buried
  // under a neighbouring prop.
  fillRounded(ctx, 196, 482, 188, 26, 13, 'rgba(8,26,34,0.92)', 'rgba(232,184,75,0.8)', 1.6);
  drawText(ctx, 'GILT SPINES = DIAL ORDER', 290, 496, {
    font: '700 13.5px Georgia, serif', color: '#ffd98a', align: 'center',
  });
  fillRounded(ctx, 454, 168, 252, 28, 14, 'rgba(8,26,34,0.88)', 'rgba(232,184,75,0.65)', 1.4);
  drawText(ctx, state.muralRead
    ? 'through the lens:  4 \u00b7 7 \u00b7 2 \u00b7 9'
    : 'four bright stars \u2014 too faint for bare eyes', 580, 183, {
    font: 'italic 700 15px Georgia, serif',
    color: state.muralRead ? '#ffd76a' : 'rgba(219,233,255,0.92)',
    align: 'center',
  });
  drawLockTag(ctx, 560, 558, 'LOCK 1 \u00b7 DESK DRAWER', state.drawerOpen);
  drawLockTag(ctx, 930, 396, 'LOCK 2 \u00b7 KEYPAD SAFE', state.safeOpen);
  drawLockTag(ctx, 1140, 568,
    state.doorOpen ? 'LOCK 3 \u00b7 OPEN TO DAWN' : 'LOCK 3 \u00b7 DIAL DOOR',
    state.doorOpen);
  if (state.doorOpen) {
    const spill = ctx.createLinearGradient(1028, 0, 560, 0);
    spill.addColorStop(0, 'rgba(255,190,100,0.34)');
    spill.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = spill;
    ctx.fillRect(560, 118, 720, 474);
  }
  // Hover highlight + name label (never over an open panel).
  if (hoverId && HOTSPOT_RECTS[hoverId] && !state.panel && !state.won) {
    const r = HOTSPOT_RECTS[hoverId];
    ctx.save();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 6]);
    ctx.lineDashOffset = -t * 26;
    roundedRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawHoverName(ctx, label, rect) {
  drawHoverLabel(ctx, rect.x + rect.w / 2, rect.y + 6, label);
}
