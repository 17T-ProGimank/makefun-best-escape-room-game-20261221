// lock-panels.js — the close-up panels of Meridian Vault: keypad safe
// (LOCK 2), symbol dial door (LOCK 3), pendulum clock, telescope view,
// clue journal, help and the graded victory screen. Each mechanism panel
// shows its clue inset beside it, so the reasoning is visible in a single
// screenshot. The eclipse finale panel lives in eclipse-finale.js.

import { DIAL_SYMBOLS, endingFor } from './puzzle-chain.js';
import { clockFaceText, clockFeedback } from './clock-chain.js';
import { MODES, formatClock, wrapText } from './modes-and-endings.js';
import { drawGlow } from './particles-and-light.js';

const PANEL = { x: 240, y: 104, w: 800, h: 496 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panelShell(ctx, state, t, title, subtitle) {
  const shake = state.shake > 0 ? Math.sin(t * 70) * 5 : 0;
  ctx.save();
  ctx.fillStyle = 'rgba(3, 10, 17, 0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.translate(shake, 0);
  ctx.fillStyle = '#102636';
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3;
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText(title, 640, PANEL.y + 54);
  if (subtitle) {
    ctx.fillStyle = '#e8f2f8';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText(subtitle, 640, PANEL.y + 88);
  }
  return shake;
}

function drawButtons(ctx, buttons, hoverId, primaryId = null) {
  for (const b of buttons) {
    const hover = hoverId === b.id;
    const primary = b.id === primaryId;
    ctx.fillStyle = primary ? (hover ? '#e8b64d' : '#c9a24d') : hover ? '#1d4258' : '#16344a';
    ctx.strokeStyle = hover ? '#ffd98a' : '#4d7d94';
    ctx.lineWidth = hover ? 3 : 2;
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = primary ? '#241a04' : '#e8f2f8';
    ctx.font = `bold ${b.fontSize || 22}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 8);
  }
}

const CLOSE = { id: 'close', x: PANEL.x + PANEL.w - 64, y: PANEL.y + 14, w: 48, h: 48, label: '\u2715' };

// --- LOCK 2: keypad safe -------------------------------------------------------

export function keypadButtons() {
  const buttons = [];
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '\u232B'];
  digits.forEach((d, i) => {
    buttons.push({
      id: `key-${d}`, label: d, fontSize: 30,
      x: 470 + (i % 3) * 116, y: 316 + Math.floor(i / 3) * 66, w: 100, h: 56,
    });
  });
  buttons.push(CLOSE);
  return buttons;
}

export function drawKeypadPanel(ctx, state, hoverId, t) {
  panelShell(ctx, state, t, 'LOCK 2 \u00b7 KEYPAD SAFE',
    state.muralRead ? 'The mural read 4 \u00b7 7 \u00b7 2 \u00b7 9, west to east.' : 'Four digits. The wall remembers them \u2014 with the right lens.');
  // Entry display.
  ctx.fillStyle = '#0a1c28';
  ctx.strokeStyle = '#4d7d94'; ctx.lineWidth = 2;
  rr(ctx, 470, 222, 332, 72, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.keypadEntry.padEnd(4, '\u00b7').split('').join(' '), 636, 276);
  // Mural clue inset.
  ctx.fillStyle = '#102a40';
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3;
  rr(ctx, 836, 222, 172, 250, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('MURAL CLUE', 922, 252);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#b9d2de';
  ctx.fillText('MIDNIGHT MERIDIAN', 922, 276);
  const digits = ['4', '7', '2', '9'];
  for (let i = 0; i < 4; i++) {
    const x = 872 + i * 36;
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('\u2605', x, 330);
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillStyle = state.muralRead ? '#ffd98a' : 'rgba(200,220,235,0.35)';
    ctx.fillText(state.muralRead ? digits[i] : '?', x, 376);
  }
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#b9d2de';
  ctx.fillText(state.muralRead ? 'read through the lens' : 'needs the STAR LENS', 922, 420);
  drawButtons(ctx, keypadButtons(), hoverId);
  ctx.restore();
}

// --- LOCK 3: symbol dial door --------------------------------------------------

export function dialButtons(state) {
  const buttons = [];
  for (let i = 0; i < 3; i++) {
    buttons.push({ id: `dial-${i}`, label: `Ring ${i + 1}: turn`, fontSize: 20, x: 330 + i * 220, y: 430, w: 200, h: 54 });
  }
  buttons.push({
    id: 'fit-gear', fontSize: 19, x: 330, y: 500, w: 200, h: 54,
    label: state.gearFitted ? 'Crank fitted \u2713' : 'FIT CRANK GEAR',
  });
  buttons.push({
    id: 'oil-gear', fontSize: 19, x: 550, y: 500, w: 200, h: 54,
    label: state.gearOiled ? 'Crank oiled \u2713' : 'OIL THE CRANK',
  });
  buttons.push({ id: 'turn-crank', label: 'TURN CRANK', fontSize: 22, x: 770, y: 500, w: 200, h: 54 });
  buttons.push(CLOSE);
  return buttons;
}

const SYMBOL_GLYPHS = { MOON: '\u263E', STAR: '\u2605', COMET: '\u2604', EYE: '\u25C9', WAVE: '\u224B', KEY: '\u26BF' };

export function drawDialPanel(ctx, state, hoverId, t) {
  panelShell(ctx, state, t, 'LOCK 3 \u00b7 DIAL VAULT DOOR',
    'Gilt spines spell the order. Fit the crank, oil the rust, then turn.');
  for (let i = 0; i < 3; i++) {
    const cx = 430 + i * 220, cy = 316;
    ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, 74, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,217,138,0.4)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 58, 0, Math.PI * 2); ctx.stroke();
    const symbol = DIAL_SYMBOLS[state.dial[i]];
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(SYMBOL_GLYPHS[symbol], cx, cy + 6);
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillStyle = '#e8f2f8';
    ctx.fillText(symbol, cx, cy + 44);
  }
  ctx.fillStyle = '#b9d2de';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Gilt spines + bookmark:  MOON \u00b7 STAR \u00b7 COMET', 640, 216);
  drawButtons(ctx, dialButtons(state), hoverId, 'turn-crank');
  ctx.restore();
}

// --- pendulum clock --------------------------------------------------------------

export function clockButtons(state) {
  return [
    { id: 'hour-minus', label: 'Hour \u2212', fontSize: 21, x: 360, y: 452, w: 150, h: 56 },
    { id: 'hour-plus', label: 'Hour +', fontSize: 21, x: 526, y: 452, w: 150, h: 56 },
    { id: 'minute-minus', label: 'Minute \u2212', fontSize: 21, x: 692, y: 452, w: 150, h: 56 },
    { id: 'minute-plus', label: 'Minute +', fontSize: 21, x: 858, y: 452, w: 150, h: 56 },
    CLOSE,
  ];
}

export function drawClockPanel(ctx, state, hoverId, t) {
  panelShell(ctx, state, t, 'THE PENDULUM CLOCK',
    'Journal: \u201cWhen both hands kiss the meridian \u2014 MIDNIGHT, 12:00 \u2014 the clock gives up its silver.\u201d');
  const cx = 520, cy = 330;
  ctx.fillStyle = '#f3e5c3';
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, 104, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4a3410';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('12', cx, cy - 66);
  ctx.fillText('6', cx, cy + 86);
  ctx.fillText('3', cx + 76, cy + 10);
  ctx.fillText('9', cx - 76, cy + 10);
  const hourAng = ((state.clockHour % 12) + state.clockMinute / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const minAng = state.clockMinute / 60 * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#241a04'; ctx.lineCap = 'round';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourAng) * 58, cy + Math.sin(hourAng) * 58); ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minAng) * 84, cy + Math.sin(minAng) * 84); ctx.stroke();
  // Digital readout + feedback + compartment.
  ctx.fillStyle = '#0a1c28';
  ctx.strokeStyle = '#4d7d94'; ctx.lineWidth = 2;
  rr(ctx, 700, 252, 260, 84, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = state.clockCompartmentOpen ? '#b8e986' : '#ffd98a';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText(clockFaceText(state), 830, 312);
  ctx.fillStyle = '#e8f2f8';
  ctx.font = 'bold 20px Georgia, serif';
  wrapText(ctx, state.clockCompartmentOpen
    ? 'Compartment open \u2014 SILVER WINDING KEY taken. It winds the eclipse rings.'
    : clockFeedback(state), 830, 376, 300, 26);
  ctx.fillStyle = '#b9d2de';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Mural banner agrees: MIDNIGHT MERIDIAN \u00b7 12:00', 640, 216);
  drawButtons(ctx, clockButtons(state), hoverId);
  ctx.restore();
}

// --- telescope, journal, help ----------------------------------------------------

export function drawTelescopePanel(ctx, state, hoverId, t) {
  panelShell(ctx, state, t, 'THROUGH THE TELESCOPE', 'Tonight\u2019s comet crosses the meridian at midnight \u2014 12:00.');
  const cx = 640, cy = 360;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, 150, 0, Math.PI * 2); ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - 150, 0, cy + 150);
  sky.addColorStop(0, '#081a30'); sky.addColorStop(1, '#1d3d5e');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - 150, cy - 150, 300, 300);
  ctx.fillStyle = '#dfeef8';
  for (let i = 0; i < 46; i++) {
    const sx = cx - 140 + ((i * 67) % 280);
    const sy = cy - 135 + ((i * 41) % 270);
    ctx.beginPath(); ctx.arc(sx, sy, i % 5 === 0 ? 2.4 : 1.4, 0, Math.PI * 2); ctx.fill();
  }
  // Comet with a streaming tail.
  drawGlow(ctx, cx + 30, cy - 30, 90, 'rgba(255,220,150,0.9)', 0.9);
  const tail = ctx.createLinearGradient(cx + 30, cy - 30, cx - 130, cy + 60);
  tail.addColorStop(0, 'rgba(255,233,176,0.95)');
  tail.addColorStop(1, 'rgba(255,233,176,0)');
  ctx.fillStyle = tail;
  ctx.beginPath();
  ctx.moveTo(cx + 38, cy - 44);
  ctx.lineTo(cx - 140, cy + 74);
  ctx.lineTo(cx - 96, cy + 84);
  ctx.lineTo(cx + 16, cy - 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(cx + 30, cy - 30, 17, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, 150, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#e8f2f8';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('COMET \u2014 the third gilt symbol, confirmed in the sky.', 640, 552);
  drawButtons(ctx, [CLOSE], hoverId);
  ctx.restore();
}

export function drawJournalPanel(ctx, state, hoverId, t) {
  panelShell(ctx, state, t, 'CLUE JOURNAL', `${state.journal.length} clues recorded \u00b7 every discovery, in order.`);
  ctx.textAlign = 'left';
  ctx.font = '19px Georgia, serif';
  const entries = state.journal.slice(-11);
  entries.forEach((entry, i) => {
    ctx.fillStyle = i % 2 === 0 ? '#e8f2f8' : '#b9d2de';
    wrapTextLeft(ctx, `\u2022 ${entry}`, PANEL.x + 56, PANEL.y + 138 + i * 36, PANEL.w - 112);
  });
  if (entries.length === 0) {
    ctx.fillStyle = '#b9d2de';
    ctx.fillText('Nothing yet. Search the room \u2014 the rug corner looks lifted often.', PANEL.x + 56, PANEL.y + 150);
  }
  drawButtons(ctx, [CLOSE], hoverId);
  ctx.restore();
}

function wrapTextLeft(ctx, text, x, y, maxWidth) {
  const words = text.split(' ');
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      return; // one line per clue keeps the journal scannable
    }
    line = trial;
  }
  ctx.fillText(line, x, y);
}

export function drawHelpPanel(ctx, state, hoverId, t) {
  panelShell(ctx, state, t, 'HOW TO PLAY', 'One room. Three chained locks. An eclipse finale.');
  const lines = [
    'Click any of the 22 hotspots to search or use it.',
    'Click an inventory item to hold it, then click where to use it.',
    'LOCK 1 desk drawer \u2192 LOCK 2 keypad safe \u2192 LOCK 3 dial door,',
    'then wind and align the eclipse moon rings behind the dial.',
    'The clock hides a silver key at 12:00; the orrery hides the chart.',
    'Modes: STORY (relaxed) \u00b7 TIMED (10:00) \u00b7 PURIST (no hints).',
    'Three graded endings reward clean, hint-free escapes.',
    'Keys: 1\u20130 select items \u00b7 digits type \u00b7 H hint \u00b7 J journal \u00b7 Esc closes.',
  ];
  ctx.textAlign = 'center';
  ctx.font = 'bold 23px Georgia, serif';
  lines.forEach((line, i) => {
    ctx.fillStyle = i % 2 === 0 ? '#e8f2f8' : '#ffd98a';
    ctx.fillText(line, 640, PANEL.y + 150 + i * 40);
  });
  drawButtons(ctx, [CLOSE], hoverId);
  ctx.restore();
}

// --- graded victory ----------------------------------------------------------------

export function drawVictoryPanel(ctx, state, hoverId, t) {
  const ending = endingFor(state);
  ctx.save();
  ctx.fillStyle = 'rgba(20, 14, 4, 0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  drawGlow(ctx, 640, 300, 430, 'rgba(255,190,90,0.75)', 0.85);
  ctx.fillStyle = 'rgba(16, 32, 44, 0.94)';
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3;
  rr(ctx, 290, 110, 700, 482, 20); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('YOU ESCAPED!', 640, 196);
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillStyle = '#fff3c4';
  ctx.fillText(ending.title, 640, 252);
  // Stars.
  ctx.font = 'bold 54px Georgia, serif';
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < ending.stars ? '#ffd98a' : 'rgba(143,178,194,0.4)';
    ctx.fillText('\u2605', 580 + i * 60, 318);
  }
  ctx.fillStyle = '#e8f2f8';
  ctx.font = '21px Georgia, serif';
  wrapText(ctx, ending.line, 640, 356, 620, 28);
  // Stats row: mode, time, hints, locks, items.
  const stats = [
    [MODES[state.mode].name, 'MODE'],
    [formatClock(state.elapsedSeconds + state.penaltySeconds), 'TIME'],
    [String(state.hintsUsed), 'HINTS'],
    ['3 / 3', 'LOCKS'],
    [`${state.inventory.length} / 10`, 'ITEMS'],
    [String(state.journal.length), 'CLUES'],
  ];
  stats.forEach(([value, label], i) => {
    const x = 370 + i * 108;
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 27px Georgia, serif';
    ctx.fillText(value, x, 452);
    ctx.fillStyle = '#9fc3d4';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(label, x, 476);
  });
  ctx.fillStyle = '#b9d2de';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('CRESCENT \u00b7 FULL \u00b7 HALF \u2014 the eclipse aligned, dawn poured in.', 640, 512);
  drawButtons(ctx, victoryButtons(), hoverId, 'again');
  ctx.restore();
  void t;
}

export function victoryButtons() {
  return [{ id: 'again', label: 'PLAY AGAIN', fontSize: 22, x: 530, y: 526, w: 220, h: 46 }];
}

export function panelButtonsFor(state) {
  switch (state.panel) {
    case 'keypad': return keypadButtons();
    case 'dial': return dialButtons(state);
    case 'clock': return clockButtons(state);
    case 'telescope':
    case 'journal':
    case 'help': return [CLOSE];
    default: return [];
  }
}

export function drawPanel(ctx, state, hoverId, t) {
  switch (state.panel) {
    case 'keypad': drawKeypadPanel(ctx, state, hoverId, t); break;
    case 'dial': drawDialPanel(ctx, state, hoverId, t); break;
    case 'clock': drawClockPanel(ctx, state, hoverId, t); break;
    case 'telescope': drawTelescopePanel(ctx, state, hoverId, t); break;
    case 'journal': drawJournalPanel(ctx, state, hoverId, t); break;
    case 'help': drawHelpPanel(ctx, state, hoverId, t); break;
    default: break;
  }
}
