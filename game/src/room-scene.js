// room-scene.js — the astronomer's vault in one 1280x720 frame, drawn
// entirely with canvas shapes (no assets). The room band is y=96..592;
// header/objective above and the inventory bar below belong to
// inventory-hud.js. Every one of the 22 hotspots has a rectangle here, and
// the important ones carry always-on labels so a screenshot reads at a
// glance: LOCK 1/2/3 tags, the mural clue, the clock, the eclipse frame.

import { drawCandleFlame, drawGlow } from './particles-and-light.js';
import { drawMoonPhase } from './eclipse-finale.js';

export const ROOM_TOP = 96;
export const ROOM_BOTTOM = 592;

// Hit rectangles for all 22 hotspots (ids match puzzle-chain HOTSPOTS).
export const HOTSPOT_RECTS = {
  window:      { x: 34,   y: 116, w: 146, h: 196 },
  portrait:    { x: 204,  y: 116, w: 92,  h: 118 },
  mural:       { x: 322,  y: 108, w: 346, h: 178 },
  'chart-wall':{ x: 692,  y: 116, w: 158, h: 118 },
  bookshelf:   { x: 868,  y: 108, w: 164, h: 246 },
  door:        { x: 1048, y: 104, w: 204, h: 388 },
  clock:       { x: 40,   y: 330, w: 112, h: 252 },
  telescope:   { x: 176,  y: 262, w: 168, h: 132 },
  'coat-stand':{ x: 304,  y: 300, w: 44,  h: 196 },
  fireplace:   { x: 168,  y: 458, w: 176, h: 124 },
  armchair:    { x: 364,  y: 416, w: 154, h: 158 },
  astrolabe:   { x: 706,  y: 252, w: 92,  h: 96 },
  lamp:        { x: 548,  y: 296, w: 72,  h: 66 },
  papers:      { x: 634,  y: 322, w: 96,  h: 44 },
  candles:     { x: 782,  y: 282, w: 66,  h: 88 },
  'desk-top':  { x: 536,  y: 356, w: 322, h: 34 },
  drawer:      { x: 556,  y: 414, w: 196, h: 62 },
  globe:       { x: 866,  y: 452, w: 96,  h: 128 },
  orrery:      { x: 712,  y: 446, w: 118, h: 130 },
  safe:        { x: 950,  y: 466, w: 88,  h: 112 },
  rug:         { x: 430,  y: 508, w: 286, h: 66 },
  grate:       { x: 238,  y: 540, w: 92,  h: 40 },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawLabelPill(ctx, x, y, text, { fill = 'rgba(8,24,36,0.88)', color = '#ffd98a', size = 17 } = {}) {
  ctx.save();
  ctx.font = `bold ${size}px Georgia, serif`;
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = fill;
  ctx.strokeStyle = 'rgba(255,217,138,0.65)';
  ctx.lineWidth = 1.5;
  rr(ctx, x - w / 2, y - size - 6, w, size + 13, 9);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y);
  ctx.restore();
  return w;
}

function drawWallAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, ROOM_TOP, 0, 470);
  wall.addColorStop(0, '#1c3d50');
  wall.addColorStop(1, '#122b3a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, ROOM_TOP, 1280, 380);
  // Wainscot rail + panels.
  ctx.fillStyle = '#0d2231';
  ctx.fillRect(0, 452, 1280, 24);
  ctx.strokeStyle = 'rgba(127,166,186,0.35)';
  ctx.lineWidth = 2;
  for (let x = 24; x < 1280; x += 128) {
    ctx.strokeRect(x, 392, 104, 52);
  }
  // Floorboards with perspective-ish seams.
  const floor = ctx.createLinearGradient(0, 476, 0, ROOM_BOTTOM);
  floor.addColorStop(0, '#4a3220');
  floor.addColorStop(1, '#2e1e12');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 476, 1280, ROOM_BOTTOM - 476);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let x = -200; x < 1500; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, 476); ctx.lineTo(x - 60, ROOM_BOTTOM); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 476); ctx.lineTo(1280, 476); ctx.stroke();
}

function drawWindow(ctx, state, t) {
  const r = HOTSPOT_RECTS.window;
  ctx.save();
  // Moonbeam spilling across the floor.
  ctx.fillStyle = 'rgba(190, 220, 245, 0.13)';
  ctx.beginPath();
  ctx.moveTo(r.x + 18, r.y + r.h);
  ctx.lineTo(r.x + r.w - 8, r.y + r.h);
  ctx.lineTo(r.x + r.w + 190, ROOM_BOTTOM);
  ctx.lineTo(r.x + 60, ROOM_BOTTOM);
  ctx.closePath(); ctx.fill();
  const sky = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  sky.addColorStop(0, '#0a1e38'); sky.addColorStop(1, '#1d3d5e');
  ctx.fillStyle = sky;
  rr(ctx, r.x, r.y, r.w, r.h, 60); ctx.fill();
  // Stars + moon (eclipsing once the finale is revealed).
  ctx.fillStyle = '#dfeef8';
  const stars = [[30, 40], [62, 78], [112, 34], [96, 118], [40, 140], [124, 86], [70, 160]];
  for (const [sx, sy] of stars) { ctx.beginPath(); ctx.arc(r.x + sx, r.y + sy, 2, 0, Math.PI * 2); ctx.fill(); }
  drawGlow(ctx, r.x + 104, r.y + 52, 52, 'rgba(255,240,200,0.8)', 0.7);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath(); ctx.arc(r.x + 104, r.y + 52, 21, 0, Math.PI * 2); ctx.fill();
  if (state.eclipseRevealed && !state.won) {
    ctx.fillStyle = '#12283e';
    ctx.beginPath(); ctx.arc(r.x + 116, r.y + 46, 19, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 9;
  rr(ctx, r.x, r.y, r.w, r.h, 60); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(r.x + r.w / 2, r.y + 6); ctx.lineTo(r.x + r.w / 2, r.y + r.h - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r.x + 6, r.y + r.h / 2); ctx.lineTo(r.x + r.w - 6, r.y + r.h / 2); ctx.stroke();
  ctx.restore();
}

function drawPortrait(ctx) {
  const r = HOTSPOT_RECTS.portrait;
  ctx.save();
  ctx.fillStyle = '#24384a'; ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 5;
  rr(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath(); ctx.arc(r.x + 46, r.y + 44, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath(); ctx.arc(r.x + 46, r.y + 34, 20, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#274b63';
  ctx.beginPath();
  ctx.moveTo(r.x + 16, r.y + r.h - 8);
  ctx.quadraticCurveTo(r.x + 46, r.y + 58, r.x + 76, r.y + r.h - 8);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawMural(ctx, state) {
  const r = HOTSPOT_RECTS.mural;
  ctx.save();
  ctx.fillStyle = '#102a40';
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 4;
  rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill(); ctx.stroke();
  // Banner: the clock clue, hidden in plain sight.
  ctx.fillStyle = '#ffd98a';
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('MIDNIGHT MERIDIAN \u00b7 12:00', r.x + r.w / 2, r.y + 36);
  // The Meridian Line and its four numbered stars.
  const y = r.y + 102;
  ctx.strokeStyle = 'rgba(255,217,138,0.75)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.moveTo(r.x + 26, y); ctx.lineTo(r.x + r.w - 26, y); ctx.stroke();
  ctx.setLineDash([]);
  const digits = ['4', '7', '2', '9'];
  for (let i = 0; i < 4; i++) {
    const x = r.x + 62 + i * 76;
    drawGlow(ctx, x, y, 34, 'rgba(255,217,138,0.7)', state.muralRead ? 0.8 : 0.35);
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const ang = -Math.PI / 2 + k * Math.PI / 5;
      const rad = k % 2 === 0 ? 15 : 6.5;
      const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.font = 'bold 36px Georgia, serif';
    ctx.fillStyle = state.muralRead ? '#ffd98a' : 'rgba(200,220,235,0.30)';
    ctx.fillText(state.muralRead ? digits[i] : '?', x, y + 52);
  }
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = '#b9d2de';
  ctx.fillText(state.muralRead ? 'STAR-CHART MURAL \u00b7 code read' : 'STAR-CHART MURAL \u00b7 needs the Star Lens',
    r.x + r.w / 2, r.y + 62);
  ctx.restore();
}

function drawChartWall(ctx, state) {
  const r = HOTSPOT_RECTS['chart-wall'];
  ctx.save();
  ctx.fillStyle = state.chartFound ? '#f3e5c3' : '#1a3448';
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 4;
  rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillStyle = state.chartFound ? '#4a3410' : '#b9d2de';
  ctx.fillText('ECLIPSE CHART', r.x + r.w / 2, r.y + 26);
  const phases = state.chartFound ? [1, 3, 2] : [0, 0, 0];
  const names = state.chartFound ? ['CRESCENT', 'FULL', 'HALF'] : ['?', '?', '?'];
  for (let i = 0; i < 3; i++) {
    const x = r.x + 32 + i * 48;
    drawMoonPhase(ctx, x, r.y + 60, 19, phases[i]);
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText(names[i], x, r.y + 98);
  }
  ctx.restore();
}

function drawBookshelf(ctx, state) {
  const r = HOTSPOT_RECTS.bookshelf;
  ctx.save();
  ctx.fillStyle = '#3a2617';
  rr(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill();
  const spineColors = ['#5e2f2f', '#274b63', '#3d5a3a', '#6b4a2a', '#463a63', '#5e2f2f', '#274b63', '#3d5a3a'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = r.y + 14 + shelf * 78;
    for (let i = 0; i < 8; i++) {
      const bx = r.x + 12 + i * 18;
      ctx.fillStyle = spineColors[(i + shelf * 3) % spineColors.length];
      ctx.fillRect(bx, sy + (i % 3) * 3, 15, 62 - (i % 3) * 3);
    }
    ctx.fillStyle = '#54381f';
    ctx.fillRect(r.x + 6, sy + 64, r.w - 12, 8);
  }
  // The three gilt spines on the middle shelf, labelled for the screenshot.
  const gilt = [['MOON', r.x + 30], ['STAR', r.x + 82], ['COMET', r.x + 134]];
  for (const [word, gx] of gilt) {
    ctx.fillStyle = '#c9a24d';
    ctx.fillRect(gx - 13, r.y + 92, 26, 62);
    ctx.save();
    ctx.translate(gx + 5, r.y + 148);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#241a04';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(word, 0, 0);
    ctx.restore();
  }
  drawLabelPill(ctx, r.x + r.w / 2, r.y + r.h - 10, 'MOON\u00b7STAR\u00b7COMET', { size: 14 });
  ctx.restore();
}

function drawDoor(ctx, state, t) {
  const r = HOTSPOT_RECTS.door;
  ctx.save();
  if (state.won) drawGlow(ctx, r.x + r.w / 2, r.y + 190, 260, 'rgba(255,190,90,0.9)', 0.95);
  else if (state.eclipseRevealed) drawGlow(ctx, r.x + r.w / 2, r.y + 170, 190, 'rgba(160,200,255,0.55)', 0.7);
  const grad = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y);
  grad.addColorStop(0, state.won ? '#8a5a28' : '#2c4a5e');
  grad.addColorStop(0.5, state.won ? '#c98f3d' : '#3d637c');
  grad.addColorStop(1, state.won ? '#8a5a28' : '#2c4a5e');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 5;
  rr(ctx, r.x, r.y, r.w, r.h, 90); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,217,138,0.5)'; ctx.lineWidth = 2.5;
  rr(ctx, r.x + 14, r.y + 14, r.w - 28, r.h - 28, 78); ctx.stroke();
  const cx = r.x + r.w / 2;
  ctx.textAlign = 'center';
  if (state.won) {
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('DAWN', cx, r.y + 150);
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('THE DOOR IS OPEN', cx, r.y + 184);
  } else if (state.eclipseRevealed) {
    // Moon rings showing behind the swung-aside dial.
    const ringColors = ['#c9a24d', '#9fc3d4', '#e8f2f8'];
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = ringColors[i];
      ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(cx, r.y + 168, 74 - i * 24, 0, Math.PI * 2); ctx.stroke();
    }
    drawMoonPhase(ctx, cx, r.y + 168 - 74, 19, state.moonRings[0]);
    drawMoonPhase(ctx, cx + 50, r.y + 168, 17, state.moonRings[1]);
    drawMoonPhase(ctx, cx, r.y + 168, 21, state.moonRings[2]);
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('ECLIPSE RINGS', cx, r.y + 282);
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillStyle = '#e8f2f8';
    ctx.fillText(state.ringsWound ? 'wound with silver \u2713' : 'wind with the SILVER KEY', cx, r.y + 308);
  } else {
    // Three symbol rings + crank socket.
    const symbols = ['\u263E', '\u2605', '\u2604'];
    for (let i = 0; i < 3; i++) {
      const cy = r.y + 96 + i * 74;
      ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(cx, cy, 31, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffd98a';
      ctx.font = 'bold 30px Georgia, serif';
      const shown = ['MOON', 'STAR', 'COMET', 'EYE', 'WAVE', 'KEY'][state.dial[i]];
      const glyph = { MOON: '\u263E', STAR: '\u2605', COMET: '\u2604', EYE: '\u25C9', WAVE: '\u224B', KEY: '\u26BF' }[shown];
      ctx.fillText(glyph, cx, cy + 11);
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillStyle = '#e8f2f8';
      ctx.fillText(shown, cx, cy + 52);
      void symbols;
    }
    // Crank socket / fitted crank.
    const sx = cx, sy = r.y + 336;
    ctx.strokeStyle = '#9fc3d4'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(sx, sy, 17, 0, Math.PI * 2); ctx.stroke();
    if (state.gearFitted) {
      ctx.strokeStyle = state.gearOiled ? '#ffd98a' : '#a86a3a';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 34, sy - 20); ctx.stroke();
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath(); ctx.arc(sx + 38, sy - 22, 8, 0, Math.PI * 2); ctx.fill();
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(state.gearOiled ? 'CRANK OILED \u2713' : 'CRANK RUSTED', cx, sy + 38);
    } else {
      ctx.fillStyle = '#b9d2de';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText('EMPTY SOCKET', cx, sy + 38);
    }
  }
  drawLabelPill(ctx, cx, r.y + r.h + 26,
    state.won ? 'LOCK 3 OPEN \u2713' : 'LOCK 3 \u00b7 ECLIPSE DOOR', { size: 15 });
  void t;
  ctx.restore();
}

function drawClock(ctx, state, t) {
  const r = HOTSPOT_RECTS.clock;
  ctx.save();
  ctx.fillStyle = '#3a2617';
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3;
  rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.fill(); ctx.stroke();
  const cx = r.x + r.w / 2, cy = r.y + 58;
  ctx.fillStyle = '#f3e5c3';
  ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#4a3410';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('12', cx, cy - 26);
  ctx.fillText('6', cx, cy + 36);
  ctx.fillText('3', cx + 30, cy + 5);
  ctx.fillText('9', cx - 30, cy + 5);
  const hourAng = ((state.clockHour % 12) + state.clockMinute / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const minAng = state.clockMinute / 60 * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#241a04'; ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourAng) * 24, cy + Math.sin(hourAng) * 24); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minAng) * 34, cy + Math.sin(minAng) * 34); ctx.stroke();
  // Pendulum, swinging on stored momentum.
  const swing = Math.sin(t * 2.2) * 0.32;
  const px = cx + Math.sin(swing) * 104, py = cy + 52 + Math.cos(swing) * 104;
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy + 52); ctx.lineTo(px, py); ctx.stroke();
  ctx.fillStyle = state.clockCompartmentOpen ? '#e8f2f8' : '#c9a24d';
  ctx.beginPath(); ctx.arc(px, py, 15, 0, Math.PI * 2); ctx.fill();
  if (state.clockCompartmentOpen) {
    ctx.fillStyle = '#0d2231';
    ctx.fillRect(cx - 30, r.y + r.h - 44, 60, 32);
    ctx.strokeStyle = '#e8f2f8'; ctx.lineWidth = 2;
    ctx.strokeRect(cx - 30, r.y + r.h - 44, 60, 32);
  }
  drawLabelPill(ctx, cx, r.y - 8,
    `CLOCK ${state.clockHour}:${String(state.clockMinute).padStart(2, '0')}${state.clockCompartmentOpen ? ' \u2713' : ''}`,
    { size: 16 });
  ctx.restore();
}

function drawTelescope(ctx, state) {
  const r = HOTSPOT_RECTS.telescope;
  ctx.save();
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const hubX = r.x + 74, hubY = r.y + 74;
  for (const dx of [-42, 0, 44]) {
    ctx.beginPath(); ctx.moveTo(hubX, hubY); ctx.lineTo(hubX + dx, r.y + r.h); ctx.stroke();
  }
  ctx.save();
  ctx.translate(hubX, hubY);
  ctx.rotate(-0.62);
  const tube = ctx.createLinearGradient(0, -13, 0, 13);
  tube.addColorStop(0, '#c9a24d'); tube.addColorStop(0.5, '#8a6a2a'); tube.addColorStop(1, '#5e4718');
  ctx.fillStyle = tube;
  rr(ctx, -58, -13, 128, 26, 10); ctx.fill();
  ctx.fillStyle = '#274b63';
  ctx.beginPath(); ctx.ellipse(70, 0, 7, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (state.telescopeSeen) drawLabelPill(ctx, hubX, r.y - 4, 'COMET AT MIDNIGHT', { size: 14 });
  ctx.restore();
}

function drawDeskCluster(ctx, state, t) {
  ctx.save();
  // Desk body.
  ctx.fillStyle = '#4a3220';
  rr(ctx, 536, 386, 322, 104, 6); ctx.fill();
  ctx.fillStyle = '#5e4028';
  ctx.fillRect(528, 374, 338, 16);
  ctx.fillStyle = '#3a2617';
  ctx.fillRect(548, 490, 18, 58);
  ctx.fillRect(828, 490, 18, 58);
  // Drawer (LOCK 1).
  const d = HOTSPOT_RECTS.drawer;
  ctx.fillStyle = state.drawerOpen ? '#241708' : '#54381f';
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3;
  rr(ctx, d.x, d.y, d.w, d.h, 6); ctx.fill(); ctx.stroke();
  if (state.drawerOpen) {
    ctx.fillStyle = '#6b4a2a';
    ctx.fillRect(d.x + 8, d.y + d.h - 14, d.w - 16, 10);
  }
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 30, 7, 0, Math.PI * 2); ctx.fill();
  drawLabelPill(ctx, d.x + d.w / 2, d.y - 8, state.drawerOpen ? 'LOCK 1 OPEN \u2713' : 'LOCK 1 \u00b7 DESK DRAWER', { size: 15 });
  // Lamp with green shade + glow.
  const lamp = HOTSPOT_RECTS.lamp;
  drawGlow(ctx, lamp.x + 36, lamp.y + 26, 86, 'rgba(140,255,190,0.5)', 0.55);
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(lamp.x + 36, lamp.y + 62); ctx.lineTo(lamp.x + 36, lamp.y + 30); ctx.stroke();
  ctx.fillStyle = '#1f6b4a';
  ctx.beginPath();
  ctx.moveTo(lamp.x + 6, lamp.y + 30);
  ctx.quadraticCurveTo(lamp.x + 36, lamp.y - 6, lamp.x + 66, lamp.y + 30);
  ctx.closePath(); ctx.fill();
  // Star papers.
  const p = HOTSPOT_RECTS.papers;
  ctx.fillStyle = '#f3e5c3';
  ctx.save();
  ctx.translate(p.x + 48, p.y + 22); ctx.rotate(-0.06);
  ctx.fillRect(-44, -18, 88, 36);
  ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-36, -8 + i * 9); ctx.lineTo(36, -8 + i * 9); ctx.stroke(); }
  ctx.strokeStyle = '#b03a3a'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(18, 2, 15, 9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // Matchbox on the desk until taken.
  if (!state.inventory.includes('matchbox')) {
    ctx.fillStyle = '#b03a3a';
    rr(ctx, 700, 356, 44, 18, 3); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('MATCHES', 722, 369);
  }
  // Candles.
  const c = HOTSPOT_RECTS.candles;
  for (const [dx, h] of [[16, 52], [46, 66]]) {
    ctx.fillStyle = '#f3e5c3';
    ctx.fillRect(c.x + dx - 7, c.y + c.h - h, 14, h);
    ctx.fillStyle = '#c9a24d';
    ctx.fillRect(c.x + dx - 11, c.y + c.h - 6, 22, 6);
    if (state.candlesLit) drawCandleFlame(ctx, c.x + dx, c.y + c.h - h - 2, t, dx);
  }
  if (state.candlesLit) drawLabelPill(ctx, c.x + 40, c.y - 6, 'HIDDEN INK \u2713', { size: 13 });
  ctx.restore();
}

function drawArmchair(ctx, state) {
  const r = HOTSPOT_RECTS.armchair;
  ctx.save();
  ctx.fillStyle = '#5e2f3d';
  rr(ctx, r.x + 18, r.y, r.w - 36, 92, 26); ctx.fill();
  ctx.fillStyle = '#6e3a4a';
  rr(ctx, r.x, r.y + 62, 40, 78, 16); ctx.fill();
  rr(ctx, r.x + r.w - 40, r.y + 62, 40, 78, 16); ctx.fill();
  ctx.fillStyle = '#7d4657';
  rr(ctx, r.x + 30, r.y + 88, r.w - 60, 42, 12); ctx.fill();
  ctx.fillStyle = '#3a2617';
  ctx.fillRect(r.x + 22, r.y + r.h - 18, 14, 18);
  ctx.fillRect(r.x + r.w - 36, r.y + r.h - 18, 14, 18);
  if (!state.tokenFound) {
    // A glint of brass between the cushions.
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(r.x + r.w - 48, r.y + 92, 6, 0, Math.PI * 2); ctx.fill();
  }
  drawLabelPill(ctx, r.x + r.w / 2 - 14, r.y - 8, state.tokenFound ? 'ARMCHAIR \u2713 TOKEN' : 'ARMCHAIR', { size: 14 });
  ctx.restore();
}

function drawOrrery(ctx, state, t) {
  const r = HOTSPOT_RECTS.orrery;
  ctx.save();
  ctx.fillStyle = '#3a2617';
  ctx.fillRect(r.x + 14, r.y + 84, r.w - 28, 10);
  ctx.fillRect(r.x + 24, r.y + 94, 12, 36);
  ctx.fillRect(r.x + r.w - 36, r.y + 94, 12, 36);
  const cx = r.x + r.w / 2, cy = r.y + 48;
  ctx.strokeStyle = 'rgba(201,162,77,0.8)'; ctx.lineWidth = 2.5;
  for (const rad of [22, 38, 52]) { ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke(); }
  drawGlow(ctx, cx, cy, 40, 'rgba(255,200,90,0.8)', 0.8);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
  const planets = [[22, 0.9, '#9fc3d4', 5], [38, 0.55, '#c97a4d', 7], [52, 0.34, '#7db38a', 6]];
  for (const [rad, speed, color, pr] of planets) {
    const a = t * speed + rad;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.42, pr, 0, Math.PI * 2); ctx.fill();
  }
  // Star slot.
  ctx.fillStyle = state.orreryOpen ? '#ffd98a' : '#0d2231';
  ctx.font = 'bold 22px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('\u2605', cx, r.y + 112);
  drawLabelPill(ctx, cx, r.y + r.h + 4, state.orreryOpen ? 'ORRERY \u2713 CHART' : 'ORRERY \u00b7 \u2605 SLOT', { size: 13 });
  ctx.restore();
}

function drawGlobeAndSafe(ctx, state) {
  ctx.save();
  const g = HOTSPOT_RECTS.globe;
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(g.x + 48, g.y + 92); ctx.lineTo(g.x + 48, g.y + 122); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(g.x + 18, g.y + 126); ctx.lineTo(g.x + 78, g.y + 126); ctx.stroke();
  const ocean = ctx.createRadialGradient(g.x + 32, g.y + 30, 6, g.x + 48, g.y + 48, 52);
  ocean.addColorStop(0, '#3d7ea6'); ocean.addColorStop(1, '#1d4258');
  ctx.fillStyle = ocean;
  ctx.beginPath(); ctx.arc(g.x + 48, g.y + 48, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7db38a';
  for (const [dx, dy, rx, ry] of [[30, 34, 16, 10], [62, 58, 13, 16], [40, 72, 10, 7]]) {
    ctx.beginPath(); ctx.ellipse(g.x + dx, g.y + dy, rx, ry, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  if (state.globeOpen) {
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(g.x + 4, g.y + 48); ctx.lineTo(g.x + 92, g.y + 48); ctx.stroke();
  }
  drawLabelPill(ctx, g.x + 34, g.y + g.h + 4, state.globeOpen ? 'GLOBE \u2713 OIL' : 'GLOBE', { size: 13 });

  const s = HOTSPOT_RECTS.safe;
  ctx.fillStyle = state.safeOpen ? '#1a2c38' : '#274b63';
  ctx.strokeStyle = '#9fc3d4'; ctx.lineWidth = 4;
  rr(ctx, s.x, s.y, s.w, s.h, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0d2231';
  rr(ctx, s.x + 14, s.y + 14, s.w - 28, 30, 5); ctx.fill();
  ctx.fillStyle = state.safeOpen ? '#7db38a' : '#ffd98a';
  ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(state.safeOpen ? 'OPEN' : '4\u00b77\u00b72\u00b79?', s.x + s.w / 2, s.y + 37);
  ctx.fillStyle = '#e8f2f8';
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      ctx.beginPath();
      ctx.arc(s.x + 24 + col * 20, s.y + 62 + row * 17, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawLabelPill(ctx, s.x + s.w / 2, s.y - 8, state.safeOpen ? 'LOCK 2 OPEN \u2713' : 'LOCK 2 \u00b7 KEYPAD SAFE', { size: 15 });
  ctx.restore();
}

function drawSmallProps(ctx, state) {
  ctx.save();
  // Fireplace (cold).
  const f = HOTSPOT_RECTS.fireplace;
  ctx.fillStyle = '#4a3a34';
  rr(ctx, f.x, f.y, f.w, f.h, 6); ctx.fill();
  ctx.fillStyle = '#170f0c';
  rr(ctx, f.x + 34, f.y + 30, f.w - 68, f.h - 30, 40); ctx.fill();
  ctx.fillStyle = '#8a7a6e';
  ctx.beginPath(); ctx.ellipse(f.x + f.w / 2, f.y + f.h - 14, 44, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(f.x - 6, f.y - 8, f.w + 12, 12);
  // Coat stand.
  const c = HOTSPOT_RECTS['coat-stand'];
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(c.x + 22, c.y + 16); ctx.lineTo(c.x + 22, c.y + c.h); ctx.stroke();
  for (const dx of [-16, 16]) {
    ctx.beginPath(); ctx.moveTo(c.x + 22, c.y + 26); ctx.lineTo(c.x + 22 + dx, c.y + 8); ctx.stroke();
  }
  ctx.fillStyle = '#274b63';
  ctx.beginPath();
  ctx.moveTo(c.x + 4, c.y + 30);
  ctx.lineTo(c.x + 40, c.y + 30);
  ctx.lineTo(c.x + 34, c.y + 118);
  ctx.lineTo(c.x + 10, c.y + 118);
  ctx.closePath(); ctx.fill();
  // Astrolabe on its stand.
  const a = HOTSPOT_RECTS.astrolabe;
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(a.x + 46, a.y + 42, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(a.x + 46, a.y + 42, 34, 13, 0.5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(a.x + 46, a.y + 42, 13, 34, 0.5, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(a.x + 46, a.y + 76); ctx.lineTo(a.x + 46, a.y + a.h); ctx.stroke();
  // Rug with curled corner.
  const rug = HOTSPOT_RECTS.rug;
  ctx.fillStyle = '#5e2f3d';
  rr(ctx, rug.x, rug.y, rug.w, rug.h, 8); ctx.fill();
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 2.5;
  rr(ctx, rug.x + 10, rug.y + 8, rug.w - 20, rug.h - 16, 6); ctx.stroke();
  ctx.fillStyle = 'rgba(255,217,138,0.5)';
  for (let i = 0; i < 5; i++) {
    const dx = rug.x + 48 + i * 48, dy = rug.y + rug.h / 2;
    ctx.beginPath();
    ctx.moveTo(dx, dy - 13); ctx.lineTo(dx + 13, dy); ctx.lineTo(dx, dy + 13); ctx.lineTo(dx - 13, dy);
    ctx.closePath(); ctx.fill();
  }
  if (state.rugLifted) {
    ctx.fillStyle = '#7d4657';
    ctx.beginPath();
    ctx.moveTo(rug.x, rug.y + rug.h);
    ctx.lineTo(rug.x + 56, rug.y + rug.h);
    ctx.lineTo(rug.x, rug.y + rug.h - 44);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(rug.x + 16, rug.y + rug.h - 14, 5, 0, Math.PI * 2); ctx.fill();
  }
  drawLabelPill(ctx, rug.x + rug.w / 2 + 58, rug.y + 26,
    state.rugLifted ? 'RUG \u00b7 KEY FOUND' : 'RUG CORNER', { size: 14 });
  // Floor grate.
  const gr = HOTSPOT_RECTS.grate;
  ctx.fillStyle = '#1a2c38';
  rr(ctx, gr.x, gr.y, gr.w, gr.h, 5); ctx.fill();
  ctx.strokeStyle = '#7fa6ba'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(gr.x + 12 + i * 17, gr.y + 6);
    ctx.lineTo(gr.x + 12 + i * 17, gr.y + gr.h - 6);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawRoom(ctx, state, t, hoverId) {
  drawWallAndFloor(ctx);
  drawWindow(ctx, state, t);
  drawPortrait(ctx);
  drawMural(ctx, state);
  drawChartWall(ctx, state);
  drawBookshelf(ctx, state);
  drawClock(ctx, state, t);
  drawTelescope(ctx, state);
  drawSmallProps(ctx, state);
  drawArmchair(ctx, state);
  drawDeskCluster(ctx, state, t);
  drawOrrery(ctx, state, t);
  drawGlobeAndSafe(ctx, state);
  drawDoor(ctx, state, t);
  // Hover outline so clickability is obvious.
  if (hoverId && HOTSPOT_RECTS[hoverId] && !state.panel && state.started && !state.won) {
    const r = HOTSPOT_RECTS[hoverId];
    ctx.save();
    ctx.strokeStyle = 'rgba(255,217,138,0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
    ctx.stroke();
    ctx.restore();
  }
}
