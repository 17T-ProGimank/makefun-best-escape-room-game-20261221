// eclipse-finale.js — the final phase inside Lock 3 of Meridian Vault.
// Turning the oiled crank with MOON\u00b7STAR\u00b7COMET set does not open the door:
// it reveals three moon rings that must be wound with the SILVER WINDING KEY
// (from the midnight clock) and aligned to the phases on the ECLIPSE CHART
// (from the orrery). The mechanism refuses brute force in-fiction and in
// code: alignment is only tested while holding the chart, and a wrong test
// shakes the panel and resets one ring. Pure logic first, panel drawing
// second, so tools/selftest.mjs can prove the gating in Node.

export const MOON_PHASES = ['NEW', 'CRESCENT', 'HALF', 'FULL'];
// Outer ring to inner ring, exactly as the eclipse chart draws them.
export const ECLIPSE_ANSWER = [1, 3, 2]; // CRESCENT · FULL · HALF
export const ECLIPSE_ANSWER_TEXT = 'CRESCENT \u00b7 FULL \u00b7 HALF';

export function ringsText(state) {
  return state.moonRings.map((i) => MOON_PHASES[i]).join(' \u00b7 ');
}

export function rotateMoonRing(state, ring, step = 1) {
  const n = MOON_PHASES.length;
  state.moonRings[ring] = ((state.moonRings[ring] + step) % n + n) % n;
  return state.moonRings[ring];
}

export function eclipseIsAligned(state) {
  return state.moonRings.every((phase, ring) => phase === ECLIPSE_ANSWER[ring]);
}

// Test the alignment. On failure exactly one ring — the first wrong one —
// is reset to NEW, so guessing ring-by-ring cannot converge quietly.
export function testEclipseAlignment(state) {
  if (eclipseIsAligned(state)) return { aligned: true, resetRing: -1 };
  const wrong = state.moonRings.findIndex((phase, ring) => phase !== ECLIPSE_ANSWER[ring]);
  state.moonRings[wrong] = 0;
  return { aligned: false, resetRing: wrong };
}

// --- panel geometry (shared by drawing and hit-testing) --------------------

export const ECLIPSE_PANEL = { x: 210, y: 96, w: 860, h: 512 };
export const RING_CENTERS = [
  { x: 400, y: 330, r: 118, label: 'OUTER RING' },
  { x: 400, y: 330, r: 82, label: 'MIDDLE RING' },
  { x: 400, y: 330, r: 48, label: 'INNER RING' },
];

export function eclipseButtons(state) {
  const p = ECLIPSE_PANEL;
  return [
    { id: 'ring0', x: 232, y: 212, w: 196, h: 52, label: 'Rotate OUTER' },
    { id: 'ring1', x: 282, y: 452, w: 236, h: 52, label: 'Rotate MIDDLE ring' },
    { id: 'ring2', x: 524, y: 212, w: 152, h: 52, label: 'Rotate INNER' },
    { id: 'wind', x: 700, y: 452, w: 320, h: 56,
      label: state.ringsWound ? 'Rings wound \u2713' : 'WIND with SILVER KEY' },
    { id: 'align', x: 700, y: 376, w: 320, h: 62, label: 'ALIGN THE ECLIPSE' },
    { id: 'close', x: p.x + p.w - 64, y: p.y + 14, w: 48, h: 48, label: '\u2715' },
  ];
}

// A moon glyph for each phase: dark disc, then the lit part clipped in.
export function drawMoonPhase(ctx, x, y, r, phaseIndex) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#16283a'; ctx.fill();
  ctx.strokeStyle = '#7fa6ba'; ctx.lineWidth = 2; ctx.stroke();
  ctx.clip();
  ctx.fillStyle = '#ffe9b0';
  if (phaseIndex === 3) { // FULL
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  } else if (phaseIndex === 2) { // HALF
    ctx.fillRect(x, y - r, r, r * 2);
  } else if (phaseIndex === 1) { // CRESCENT
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16283a';
    ctx.beginPath(); ctx.arc(x + r * 0.55, y - r * 0.15, r * 0.85, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawEclipsePanel(ctx, state, hoverId, t) {
  const p = ECLIPSE_PANEL;
  const shake = state.shake > 0 ? Math.sin(t * 70) * 5 : 0;
  ctx.save();
  ctx.fillStyle = 'rgba(3, 10, 17, 0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.translate(shake, 0);
  ctx.fillStyle = '#102636';
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3;
  roundRect(ctx, p.x, p.y, p.w, p.h, 18); ctx.fill(); ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText('LOCK 3 \u00b7 THE ECLIPSE FINALE', 640, p.y + 52);
  ctx.fillStyle = '#e8f2f8';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('Align the three moon rings to the eclipse chart. Force will not do it \u2014 understanding will.', 640, p.y + 86);

  // Concentric rings, outer to inner, each showing its current phase moon.
  const ringColors = ['#c9a24d', '#9fc3d4', '#e8f2f8'];
  for (let i = 0; i < 3; i++) {
    const c = RING_CENTERS[i];
    ctx.strokeStyle = ringColors[i];
    ctx.lineWidth = i === 0 ? 16 : 12;
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.stroke();
  }
  // Phase moons ride at the top of each ring so all three read at a glance.
  drawMoonPhase(ctx, 400 - 118, 330, 30, state.moonRings[0]);
  drawMoonPhase(ctx, 400 + 82, 330, 26, state.moonRings[1]);
  drawMoonPhase(ctx, 400, 330, 34, state.moonRings[2]);
  ctx.fillStyle = '#0a1c28';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('', 400, 330);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`Rings: ${ringsText(state)}`, 400, p.y + p.h - 20);

  // Eclipse chart inset: the answer, legible, beside the mechanism.
  const chart = { x: 700, y: 192, w: 320, h: 152 };
  ctx.fillStyle = '#f3e5c3';
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3;
  roundRect(ctx, chart.x, chart.y, chart.w, chart.h, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4a3410';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(state.chartFound ? 'ECLIPSE CHART' : 'ECLIPSE CHART \u2014 NOT FOUND', chart.x + chart.w / 2, chart.y + 34);
  if (state.chartFound) {
    const names = ['OUTER', 'MIDDLE', 'INNER'];
    for (let i = 0; i < 3; i++) {
      const mx = chart.x + 62 + i * 98;
      drawMoonPhase(ctx, mx, chart.y + 76, 28, ECLIPSE_ANSWER[i]);
      ctx.fillStyle = '#4a3410';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.fillText(names[i], mx, chart.y + 122);
      ctx.fillText(MOON_PHASES[ECLIPSE_ANSWER[i]], mx, chart.y + 142);
    }
  } else {
    ctx.font = '18px Georgia, serif';
    ctx.fillText('A star token opens the orrery.', chart.x + chart.w / 2, chart.y + 84);
    ctx.fillText('The chart waits inside.', chart.x + chart.w / 2, chart.y + 112);
  }

  for (const b of eclipseButtons(state)) {
    const hover = hoverId === b.id;
    const primary = b.id === 'align';
    ctx.fillStyle = primary ? (hover ? '#e8b64d' : '#c9a24d') : (hover ? '#1d4258' : '#16344a');
    ctx.strokeStyle = hover ? '#ffd98a' : '#4d7d94';
    ctx.lineWidth = hover ? 3 : 2;
    roundRect(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = primary ? '#241a04' : '#e8f2f8';
    ctx.font = `bold ${b.id === 'close' ? 24 : 20}px Georgia, serif`;
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 7);
  }
  ctx.fillStyle = '#9fc3d4';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(state.ringsWound
    ? 'Silver key wound \u2713 \u00b7 hold the CHART, then ALIGN'
    : 'The rings are slack \u2014 wind them with the SILVER KEY (clock, 12:00)', 860, 368);
  ctx.restore();
}
