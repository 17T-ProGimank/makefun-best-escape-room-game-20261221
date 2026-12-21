// main.js — boots Meridian Vault: canvas loop, mouse + keyboard input, hotspot dispatch,
// timer, best-time saving, and wiring puzzle-state rules to art, panels, sound and particles.
import { newGame, searchSpot, useDrawer, pressKeypad, turnDial, useCrank, useHint, ITEMS } from './puzzle-state.js';
import { drawRoom, HOTSPOTS } from './room-art.js';
import { drawHUD, drawBottomBar, drawPanel, drawTitle, drawVictory, TOP_BUTTONS, panelButtons, inventorySlots } from './hud-panels.js';
import { Particles } from './particles.js';
import { sfx, setMuted, isMuted } from './audio-synth.js';
import { applyShot } from './shot-staging.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');
let s = newGame(seed);
let hover = applyShot(s, shot);
const particles = new Particles(seed);
let best = Number(localStorage.getItem('meridian-vault-best') || 0) || 0;
let lastTickSecond = -1;
window.__meridianVault = { get state() { return s; } };

function reset() { const keep = s.seed; s = newGame(keep); s.screen = 'play'; s.startedAt = performance.now(); }
function celebrate(x, y) { particles.burst(x, y); sfx.clunk(); }
function afterAction(before) {
  if (!before.foundKey && s.foundKey) { sfx.pickup(); particles.burst(380, 552, '#ffe9a8', 26); }
  if (!before.drawerOpen && s.drawerOpen) celebrate(430, 490);
  if (!before.safeOpen && s.safeOpen) celebrate(824, 402);
  if (!before.dialAligned && s.dialAligned) { sfx.align(); particles.burst(1140, 238, '#b8ffd2', 36); }
  if (!before.escaped && s.escaped) {
    sfx.creak(); setTimeout(() => sfx.chime(), 250); particles.burst(1140, 360, '#ffe9a8', 90);
    const total = Math.round(s.elapsed + s.penalty);
    if (!best || total < best) { best = total; localStorage.setItem('meridian-vault-best', String(best)); }
  }
}
function act(fn) { const before = { ...s }; fn(); afterAction(before); }

function clickHotspot(id) {
  act(() => {
    if (id === 'chart') { s.panel = 'chart'; sfx.click(); }
    else if (id === 'books') { s.panel = 'books'; sfx.click(); }
    else if (id === 'safe') { s.panel = 'keypad'; sfx.click(); }
    else if (id === 'door') { s.panel = 'dial'; sfx.click(); }
    else if (id === 'drawer') useDrawer(s);
    else { searchSpot(s, id); if (id !== 'rug' || !s.foundKey) sfx.click(); }
  });
}
function clickPanelButton(id) {
  act(() => {
    if (id === 'close') { s.panel = null; sfx.click(); }
    else if (id.startsWith('pad:')) {
      const key = id.slice(4), wasOpen = s.safeOpen, errs = s.keypadError;
      pressKeypad(s, key);
      if (!wasOpen && s.safeOpen) { /* celebrate in afterAction */ }
      else if (s.keypadError > errs) sfx.buzz(); else sfx.beep();
    } else if (id.startsWith('ring:')) { turnDial(s, Number(id.slice(5))); sfx.ratchet(); }
    else if (id === 'crank') { const was = s.crankFitted; useCrank(s); if (!was && s.crankFitted) sfx.ratchet(); }
  });
}
function clickTop(id) {
  act(() => {
    if (id === 'hint') { useHint(s); sfx.click(); }
    else if (id === 'journal') { s.panel = s.panel === 'journal' ? null : 'journal'; sfx.click(); }
    else if (id === 'help') { s.panel = s.panel === 'help' ? null : 'help'; sfx.click(); }
    else if (id === 'mute') { setMuted(!isMuted()); }
  });
}
const hit = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * 1280, y: (e.clientY - r.top) / r.height * 720 };
}
canvas.addEventListener('mousemove', e => {
  const { x, y } = toGame(e);
  hover = (!s.panel && s.screen === 'play') ? (HOTSPOTS.find(h => hit(h, x, y))?.id || null) : null;
  canvas.style.cursor = hover || s.panel || s.screen !== 'play' ? 'pointer' : 'default';
});
canvas.addEventListener('click', e => {
  const { x, y } = toGame(e);
  if (s.screen === 'title') { if (hit({ x: 490, y: 436, w: 300, h: 58 }, x, y)) { reset(); sfx.chime(); } return; }
  if (s.screen === 'victory') { if (hit({ x: 500, y: 486, w: 280, h: 54 }, x, y)) { reset(); sfx.click(); } return; }
  const top = TOP_BUTTONS.find(b => hit(b, x, y));
  if (top) return clickTop(top.id);
  const slot = inventorySlots(s).find(b => hit(b, x, y));
  if (slot) {
    const id = s.inventory[Number(slot.id.slice(5))];
    if (id) act(() => {
      s.selected = id; s.message = `${ITEMS[id].name} selected. ${ITEMS[id].blurb}`; sfx.click();
      if (id === 'journal') s.panel = 'journal';
    });
    return;
  }
  if (s.panel) {
    const b = panelButtons(s).find(b => hit(b, x, y));
    if (b) clickPanelButton(b.id);
    return;
  }
  const h = HOTSPOTS.find(h => hit(h, x, y));
  if (h) clickHotspot(h.id);
});
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (s.screen === 'title' && (k === 'enter' || k === ' ')) { reset(); return; }
  if (s.screen === 'victory' && (k === 'r' || k === 'enter')) { reset(); return; }
  if (s.screen !== 'play') return;
  if (k === 'escape') { s.panel = null; return; }
  if (s.panel === 'keypad') {
    if (/^[0-9]$/.test(k)) return clickPanelButton('pad:' + k);
    if (k === 'enter') return clickPanelButton('pad:ENTER');
    if (k === 'backspace') { s.keypadEntry = s.keypadEntry.slice(0, -1); return; }
  }
  if (s.panel === 'dial' && ['1', '2', '3'].includes(k)) return clickPanelButton('ring:' + (Number(k) - 1));
  if (k === 'h') clickTop('hint');
  else if (k === 'j') clickTop('journal');
  else if (k === 'm') clickTop('mute');
  else if (/^[1-6]$/.test(k)) {
    const id = s.inventory[Number(k) - 1];
    if (id) { s.selected = id; s.message = `${ITEMS[id].name} selected. ${ITEMS[id].blurb}`; sfx.click(); }
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = shot ? 12.35 : now / 1000;
  if (!shot && s.screen === 'play') {
    s.elapsed += dt;
    const sec = Math.floor(s.elapsed);
    if (sec !== lastTickSecond) { lastTickSecond = sec; if (sec % 2 === 0) sfx.tick(); }
  }
  particles.update(shot ? 0 : dt, t);
  g.fillStyle = '#07161c'; g.fillRect(0, 0, 1280, 720);
  drawRoom(g, s, t, hover);
  drawBottomBar(g, s);
  if (s.screen === 'title') drawTitle(g, s, t, best);
  else if (s.screen === 'victory') drawVictory(g, s, best);
  else drawPanel(g, s, t);
  drawHUD(g, s, t, isMuted());
  particles.draw(g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
