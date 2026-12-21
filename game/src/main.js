// main.js — Meridian Vault round 2: one astronomer-vault room, three chained
// locks (desk drawer -> keypad safe -> dial door), 14 hotspots, 7 items,
// clue journal, hint ladder, synth audio. Canvas 1280x720, letterboxed to
// the window; mouse + keyboard; ?shot=room|keypad|dial|victory stages the
// deterministic screenshot states from shot-staging.js.

import {
  HOTSPOTS, createVaultState, clickHotspot, selectItem, pressKeypadDigit,
  clearKeypad, cycleDialRing, fitCrankGear, oilCrankGear, turnCrank,
} from './puzzle-chain.js';
import { drawRoom, drawHoverName, HOTSPOT_RECTS } from './room-scene.js';
import {
  HEADER_BUTTONS, SLOT_COUNT, inventorySlotRect, drawHeader, drawInventoryBar,
} from './inventory-hud.js';
import {
  drawKeypadPanel, drawDialPanel, drawTelescopePanel, drawJournalPanel,
  drawHelpPanel, drawVictoryCard,
} from './lock-panels.js';
import { toggleJournal, toggleHelp, closePanel, requestHint } from './journal-and-hints.js';
import { spawnBurst, stepAndDrawParticles } from './particles-and-light.js';
import { ensureAudio, playSound } from './audio-synth.js';
import { stageShot, shotNameFromQuery } from './shot-staging.js';

const VIEW_W = 1280;
const VIEW_H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const shotName = shotNameFromQuery(window.location.search);
const staged = shotName ? stageShot(shotName) : null;

let state = staged ? staged.state : createVaultState();
let startedAt = performance.now();
let frozenElapsed = staged ? staged.elapsedSeconds : null;
let hoverId = null;
let panelButtons = [];
let particles = [];
let lastFrameAt = performance.now();

function elapsedSeconds() {
  if (frozenElapsed !== null) return frozenElapsed + state.penaltySeconds;
  return (performance.now() - startedAt) / 1000 + state.penaltySeconds;
}

function resizeCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = Math.round(VIEW_W * scale * window.devicePixelRatio);
  canvas.height = Math.round(VIEW_H * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.round(VIEW_H * scale)}px`;
}

function toViewCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w &&
    point.y >= rect.y && point.y <= rect.y + rect.h;
}

// What is under the pointer, in priority order: panel buttons, header
// buttons, inventory slots, then room hotspots (HOTSPOTS order).
function hitTest(point) {
  if (state.panel || state.won) {
    for (const button of panelButtons)
      if (inside(point, button)) return `panel:${button.id}`;
    return null;
  }
  for (const button of HEADER_BUTTONS)
    if (inside(point, button)) return `button:${button.id}`;
  for (let i = 0; i < SLOT_COUNT; i++)
    if (inside(point, inventorySlotRect(i))) return `slot:${i}`;
  for (const hotspot of HOTSPOTS)
    if (inside(point, HOTSPOT_RECTS[hotspot.id])) return hotspot.id;
  return null;
}

function announce(result) {
  if (result && result.message) statusLine.textContent = result.message;
  if (result && result.sound) playSound(result.sound);
}

const BURST_SPOTS = {
  drawer: [560, 490],
  safe: [940, 290],
  door: [1140, 330],
  mural: [580, 260],
  candles: [666, 350],
  globe: [778, 452],
  bookshelf: [290, 300],
  rug: [322, 562],
};

function maybeBurst(hotspotId, before) {
  const unlocked = (!before.drawer && state.drawerOpen) ||
    (!before.safe && state.safeOpen) || (!before.door && state.doorOpen);
  const found = state.inventory.length > before.items;
  if (unlocked || found) {
    const [bx, by] = BURST_SPOTS[hotspotId] || [640, 360];
    spawnBurst(particles, bx, by, unlocked ? 56 : 30);
  }
}

function snapshot() {
  return {
    drawer: state.drawerOpen, safe: state.safeOpen,
    door: state.doorOpen, items: state.inventory.length,
  };
}

function handlePanelButton(id) {
  const before = snapshot();
  let result = null;
  if (id === 'close') result = closePanel(state);
  else if (id === 'again') { restart(); return; }
  else if (id.startsWith('key:')) {
    const key = id.slice(4);
    result = key === 'C' || key === '\u232b'
      ? clearKeypad(state)
      : pressKeypadDigit(state, key);
    if (state.safeOpen) spawnBurst(particles, 940, 290, 56);
  } else if (id.startsWith('ring-up:')) {
    result = cycleDialRing(state, Number(id.slice(8)), 1);
  } else if (id.startsWith('ring-down:')) {
    result = cycleDialRing(state, Number(id.slice(10)), -1);
  } else if (id === 'fit-gear') {
    if (state.selected !== 'crank-gear') selectItem(state, 'crank-gear');
    result = fitCrankGear(state);
  } else if (id === 'oil-gear') {
    if (state.selected !== 'oil-can' && state.inventory.includes('oil-can'))
      selectItem(state, 'oil-can');
    result = oilCrankGear(state);
  } else if (id === 'turn-crank') {
    result = turnCrank(state);
    if (state.won) {
      frozenElapsed = elapsedSeconds() - state.penaltySeconds;
      spawnBurst(particles, 1140, 330, 80, '#ffe9a8');
    }
  }
  maybeBurst('door', before);
  announce(result);
}

function handleClick(point) {
  ensureAudio();
  const hit = hitTest(point);
  if (!hit) return;
  if (hit.startsWith('panel:')) { handlePanelButton(hit.slice(6)); return; }
  if (hit === 'button:hint') { announce(requestHint(state)); return; }
  if (hit === 'button:journal') { announce(toggleJournal(state)); return; }
  if (hit === 'button:help') { announce(toggleHelp(state)); return; }
  if (hit.startsWith('slot:')) {
    const itemId = state.inventory[Number(hit.slice(5))];
    if (itemId) announce(selectItem(state, itemId));
    return;
  }
  const before = snapshot();
  const result = clickHotspot(state, hit);
  maybeBurst(hit, before);
  announce(result);
}

function restart() {
  state = createVaultState();
  startedAt = performance.now();
  frozenElapsed = null;
  particles = [];
  panelButtons = [];
  statusLine.textContent = state.log[0];
  playSound('chime');
}

canvas.addEventListener('pointermove', (event) => {
  hoverId = hitTest(toViewCoords(event));
  canvas.style.cursor = hoverId ? 'pointer' : 'default';
});
canvas.addEventListener('pointerdown', (event) => handleClick(toViewCoords(event)));
canvas.addEventListener('pointerleave', () => { hoverId = null; });

window.addEventListener('keydown', (event) => {
  ensureAudio();
  if (event.key === 'Escape') { announce(closePanel(state)); return; }
  if (state.panel === 'keypad' && /^[0-9]$/.test(event.key)) {
    announce(pressKeypadDigit(state, event.key));
    if (state.safeOpen) spawnBurst(particles, 940, 290, 56);
    return;
  }
  if (state.panel) return;
  if (event.key === 'h' || event.key === 'H') announce(requestHint(state));
  else if (event.key === 'j' || event.key === 'J') announce(toggleJournal(state));
  else if (/^[1-8]$/.test(event.key)) {
    const itemId = state.inventory[Number(event.key) - 1];
    if (itemId) announce(selectItem(state, itemId));
  }
});

function drawPanel(t) {
  if (state.won) {
    panelButtons = drawVictoryCard(ctx, state, elapsedSeconds(), hoverId);
  } else if (state.panel === 'keypad') {
    panelButtons = drawKeypadPanel(ctx, state, t, hoverId);
  } else if (state.panel === 'dial') {
    panelButtons = drawDialPanel(ctx, state, t, hoverId);
  } else if (state.panel === 'telescope') {
    panelButtons = drawTelescopePanel(ctx, state, t, hoverId);
  } else if (state.panel === 'journal') {
    panelButtons = drawJournalPanel(ctx, state, hoverId);
  } else if (state.panel === 'help') {
    panelButtons = drawHelpPanel(ctx, state, hoverId);
  } else {
    panelButtons = [];
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrameAt) / 1000);
  lastFrameAt = now;
  const t = staged ? staged.frozenTime : now / 1000;
  if (state.keypadShake > 0 && !staged) state.keypadShake -= 1;

  ctx.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
  drawRoom(ctx, state, t, hoverId);
  drawHeader(ctx, state, elapsedSeconds(), hoverId);
  drawInventoryBar(ctx, state, hoverId);
  if (hoverId && HOTSPOT_RECTS[hoverId] && !state.panel && !state.won) {
    const hotspot = HOTSPOTS.find((h) => h.id === hoverId);
    if (hotspot) drawHoverName(ctx, hotspot.label, HOTSPOT_RECTS[hoverId]);
  }
  drawPanel(t);
  if (!staged) stepAndDrawParticles(ctx, particles, dt);
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
statusLine.textContent = state.log[state.log.length - 1];
requestAnimationFrame(frame);
