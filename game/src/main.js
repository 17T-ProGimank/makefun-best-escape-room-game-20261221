// main.js — Meridian Vault (round 3) entry point: canvas setup, the render
// loop, mouse/keyboard input, timers per mode, and ?shot= staging for
// screenshots. All rules live in puzzle-chain.js; this file only routes
// clicks to them and draws what they decide.

import {
  HOTSPOTS, ITEM_ORDER, adjustClock, alignEclipse, clickHotspot,
  createVaultState, cycleDialRing, fitCrankGear, oilCrankGear,
  pressKeypadDigit, clearKeypad, rotateRing, selectItem, startGame,
  takeHint, turnCrank, windMoonRings,
} from './puzzle-chain.js';
import { HOTSPOT_RECTS, drawLabelPill, drawRoom } from './room-scene.js';
import { HUD_BUTTONS, SLOT_RECTS, drawHud } from './inventory-hud.js';
import { drawPanel, drawVictoryPanel, panelButtonsFor, victoryButtons } from './lock-panels.js';
import { drawEclipsePanel, eclipseButtons } from './eclipse-finale.js';
import { MODE_CARD_RECTS, drawStartOverlay } from './modes-and-endings.js';
import { ParticleField } from './particles-and-light.js';
import { playSound, unlockAudioOnGesture } from './audio-synth.js';
import { SHOT_NAMES, stageShot } from './shot-staging.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = 1280;
canvas.height = 720;

function fitCanvasToWindow() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  canvas.style.width = `${Math.floor(1280 * scale)}px`;
  canvas.style.height = `${Math.floor(720 * scale)}px`;
}
window.addEventListener('resize', fitCanvasToWindow);
fitCanvasToWindow();

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 1;
const shot = params.get('shot');
const particles = new ParticleField(seed);

let state = SHOT_NAMES.includes(shot) ? stageShot(shot) : createVaultState('story');
let hoverHotspot = null;
let hoverSlot = -1;
let hoverButton = null;
let hoverCard = null;
let mouse = { x: -100, y: -100 };

function announce(result) {
  if (!result) return;
  playSound(result.sound);
  if (statusLine) statusLine.textContent = result.message;
  if (result.ok && (result.sound === 'unlock' || result.sound === 'pickup' || result.sound === 'chime')) {
    particles.burst(mouse.x, mouse.y, '#ffd98a', 22);
  }
  if (result.sound === 'eclipse') particles.burst(640, 330, '#ffe9b0', 90);
  if (result.sound === 'door') particles.burst(1150, 300, '#c9b8f0', 50);
}

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// Smallest rectangle wins, so papers/lamp/candles beat the desk top and the
// drawer beats the desk body where they overlap.
function hotspotAt(x, y) {
  let best = null;
  let bestArea = Infinity;
  for (const spot of HOTSPOTS) {
    const rect = HOTSPOT_RECTS[spot.id];
    if (rect && inside(rect, x, y) && rect.w * rect.h < bestArea) {
      best = spot.id;
      bestArea = rect.w * rect.h;
    }
  }
  return best;
}

function currentButtons() {
  if (state.won) return victoryButtons();
  if (state.panel === 'eclipse') return eclipseButtons(state);
  if (state.panel) return panelButtonsFor(state);
  return HUD_BUTTONS;
}

function handleButton(id) {
  if (id === 'close') { state.panel = null; playSound('click'); return; }
  if (id === 'again') { state = createVaultState(state.mode); playSound('chime'); return; }
  if (id === 'hint') return announce(takeHint(state));
  if (id === 'journal') { state.panel = 'journal'; playSound('click'); return; }
  if (id === 'help') { state.panel = 'help'; playSound('click'); return; }
  if (id.startsWith('key-')) {
    const key = id.slice(4);
    if (key === 'C' || key === '\u232B') return announce(clearKeypad(state));
    return announce(pressKeypadDigit(state, key));
  }
  if (id.startsWith('dial-')) return announce(cycleDialRing(state, Number(id.slice(5))));
  if (id === 'fit-gear') {
    if (!state.gearFitted && state.inventory.includes('crank-gear')) selectItem(state, 'crank-gear');
    return announce(fitCrankGear(state));
  }
  if (id === 'oil-gear') {
    if (!state.gearOiled && state.inventory.includes('oil-can')) selectItem(state, 'oil-can');
    return announce(oilCrankGear(state));
  }
  if (id === 'turn-crank') return announce(turnCrank(state));
  if (id === 'hour-plus') return announce(adjustClock(state, 'hour', 1));
  if (id === 'hour-minus') return announce(adjustClock(state, 'hour', -1));
  if (id === 'minute-plus') return announce(adjustClock(state, 'minute', 1));
  if (id === 'minute-minus') return announce(adjustClock(state, 'minute', -1));
  if (id === 'ring0') return announce(rotateRing(state, 0));
  if (id === 'ring1') return announce(rotateRing(state, 1));
  if (id === 'ring2') return announce(rotateRing(state, 2));
  if (id === 'wind') {
    if (!state.ringsWound && state.inventory.includes('silver-key')) selectItem(state, 'silver-key');
    return announce(windMoonRings(state));
  }
  if (id === 'align') return announce(alignEclipse(state));
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (1280 / rect.width),
    y: (event.clientY - rect.top) * (720 / rect.height),
  };
}

canvas.addEventListener('pointermove', (event) => {
  mouse = canvasPoint(event);
  hoverCard = null; hoverButton = null; hoverSlot = -1; hoverHotspot = null;
  if (!state.started) {
    const card = MODE_CARD_RECTS.find((c) => inside(c, mouse.x, mouse.y));
    hoverCard = card ? card.id : null;
    canvas.style.cursor = hoverCard ? 'pointer' : 'default';
    return;
  }
  const button = currentButtons().find((b) => inside(
    b.id === 'hint' || b.id === 'journal' || b.id === 'help' ? { ...b, y: b.y + 8 } : b,
    mouse.x, mouse.y));
  if (button) hoverButton = button.id;
  SLOT_RECTS.forEach((slot, i) => {
    if (inside({ ...slot, y: slot.y + 8, h: slot.h - 8 }, mouse.x, mouse.y)) hoverSlot = i;
  });
  if (!state.panel && !state.won) hoverHotspot = hotspotAt(mouse.x, mouse.y);
  canvas.style.cursor = (hoverButton || hoverSlot >= 0 || hoverHotspot) ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  unlockAudioOnGesture();
  mouse = canvasPoint(event);
  if (!state.started) {
    const card = MODE_CARD_RECTS.find((c) => inside(c, mouse.x, mouse.y));
    if (card) announce(startGame(state, card.id));
    return;
  }
  const button = currentButtons().find((b) => inside(
    b.id === 'hint' || b.id === 'journal' || b.id === 'help' ? { ...b, y: b.y + 8 } : b,
    mouse.x, mouse.y));
  if (button) { handleButton(button.id); return; }
  if (state.panel || state.won) return;
  const slotIndex = SLOT_RECTS.findIndex((slot) =>
    inside({ ...slot, y: slot.y + 8, h: slot.h - 8 }, mouse.x, mouse.y));
  if (slotIndex >= 0) {
    const id = ITEM_ORDER[slotIndex];
    if (state.inventory.includes(id)) announce(selectItem(state, id));
    return;
  }
  const spot = hotspotAt(mouse.x, mouse.y);
  if (spot) announce(clickHotspot(state, spot));
});

window.addEventListener('keydown', (event) => {
  if (!state.started) return;
  unlockAudioOnGesture();
  if (event.key === 'Escape') { state.panel = null; return; }
  if (state.panel === 'keypad' && /^[0-9]$/.test(event.key)) {
    announce(pressKeypadDigit(state, event.key));
    return;
  }
  if (state.panel) return;
  if (event.key === 'h' || event.key === 'H') announce(takeHint(state));
  else if (event.key === 'j' || event.key === 'J') state.panel = 'journal';
  else if (/^[0-9]$/.test(event.key)) {
    const index = event.key === '0' ? 9 : Number(event.key) - 1;
    const id = ITEM_ORDER[index];
    if (id && state.inventory.includes(id)) announce(selectItem(state, id));
  }
});

let lastTimestamp = performance.now();
let shotClock = 2.4; // fixed render time for deterministic screenshots

function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  const t = shot ? shotClock : now / 1000;

  if (state.started && !state.won && !shot) {
    state.elapsedSeconds += dt;
    if (state.mode === 'timed' && state.timeLeftSeconds > 0) {
      state.timeLeftSeconds = Math.max(0, state.timeLeftSeconds - dt);
      if (state.timeLeftSeconds === 0) {
        state.log.push('Dawn breaks outside \u2014 the time bonus is gone, but the vault can still be beaten.');
        playSound('deny');
      }
    }
  }
  if (state.shake > 0) state.shake -= 1;
  particles.update(shot ? 0 : dt);

  drawRoom(ctx, state, t, hoverHotspot);
  particles.draw(ctx, t);
  drawHud(ctx, state, hoverSlot, hoverButton);

  if (hoverHotspot && !state.panel && state.started && !state.won) {
    const spot = HOTSPOTS.find((s) => s.id === hoverHotspot);
    if (spot) drawLabelPill(ctx, mouse.x, mouse.y - 14, spot.label, { size: 17 });
  }
  if (!state.started) drawStartOverlay(ctx, hoverCard, t);
  else if (state.won) drawVictoryPanel(ctx, state, hoverButton, t);
  else if (state.panel === 'eclipse') drawEclipsePanel(ctx, state, hoverButton, t);
  else if (state.panel) drawPanel(ctx, state, hoverButton, t);

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
