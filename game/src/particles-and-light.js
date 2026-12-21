// particles-and-light.js — shared canvas drawing helpers, glow, dust motes,
// candle flames and unlock particle bursts for Meridian Vault.

export const INK = '#f3e5c3';
export const GOLD = '#e8b84b';
export const GOLD_DARK = '#9a742a';
export const TEAL_DEEP = '#0d2b33';
export const PANEL_BG = 'rgba(10, 32, 40, 0.94)';

export function roundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRounded(ctx, x, y, w, h, r, fill, stroke, lineWidth = 2) {
  roundedRect(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

export function verticalGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function radialGlow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

export function drawText(ctx, text, x, y, opts = {}) {
  ctx.save();
  ctx.font = opts.font || '600 16px Georgia, "Times New Roman", serif';
  ctx.fillStyle = opts.color || INK;
  ctx.textAlign = opts.align || 'left';
  ctx.textBaseline = opts.baseline || 'middle';
  if (opts.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 2; }
  ctx.fillText(text, x, y);
  ctx.restore();
}

// Deterministic pseudo-random from an integer seed (stable art, stable shots).
export function seededRandom(seed) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function drawDustMotes(ctx, t, region, count = 46) {
  const rand = seededRandom(77);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const baseX = region.x + rand() * region.w;
    const baseY = region.y + rand() * region.h;
    const drift = Math.sin(t * 0.35 + i * 1.7) * 9;
    const fall = ((t * 4 + i * 23) % region.h);
    const y = region.y + ((baseY - region.y + fall) % region.h);
    ctx.globalAlpha = 0.10 + 0.16 * (0.5 + 0.5 * Math.sin(t * 1.3 + i));
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    ctx.arc(baseX + drift, y, 1.4 + (i % 3) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawCandleFlame(ctx, x, y, t, scale = 1) {
  const flicker = Math.sin(t * 11 + x) * 1.6 + Math.sin(t * 23 + y) * 0.9;
  radialGlow(ctx, x, y - 8 * scale, 52 * scale, 'rgba(255,180,70,0.55)', 0.55);
  ctx.save();
  ctx.translate(x + flicker * 0.4, y);
  ctx.scale(scale, scale);
  const flame = ctx.createLinearGradient(0, 0, 0, -26);
  flame.addColorStop(0, '#ff8a2a');
  flame.addColorStop(0.55, '#ffc94d');
  flame.addColorStop(1, '#fff3c4');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.quadraticCurveTo(-7, -14, flicker, -27);
  ctx.quadraticCurveTo(7, -14, 6, 0);
  ctx.quadraticCurveTo(0, 4, -6, 0);
  ctx.fill();
  ctx.fillStyle = '#fff8dd';
  ctx.beginPath();
  ctx.ellipse(0, -7, 2.6, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A short burst of gold sparks; main.js owns the live particle list.
export function spawnBurst(particles, x, y, count = 42, color = '#ffd76a') {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (i % 5) * 0.13;
    const speed = 60 + (i % 7) * 26;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 70,
      life: 0.9 + (i % 4) * 0.18,
      age: 0,
      color,
      size: 2 + (i % 3),
    });
  }
}

export function stepAndDrawParticles(ctx, particles, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.age += dt;
    if (p.age >= p.life) { particles.splice(i, 1); continue; }
    p.vy += 260 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    ctx.save();
    ctx.globalAlpha = 1 - p.age / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawLockTag(ctx, x, y, text, open, align = 'center') {
  ctx.save();
  ctx.font = '700 15px Georgia, serif';
  const w = ctx.measureText(text).width + 30;
  const left = align === 'center' ? x - w / 2 : x;
  fillRounded(ctx, left, y - 14, w, 28, 14,
    open ? 'rgba(24, 84, 52, 0.95)' : 'rgba(74, 48, 14, 0.95)',
    open ? '#7fd79a' : GOLD, 2);
  drawText(ctx, `${open ? '\u2713' : '\u25c6'} ${text}`, left + w / 2, y + 1, {
    font: '700 15px Georgia, serif',
    color: open ? '#c9f2d4' : '#ffe1a0',
    align: 'center',
  });
  ctx.restore();
  return w;
}

export function drawHoverLabel(ctx, x, y, text) {
  ctx.save();
  ctx.font = '700 16px Georgia, serif';
  const w = ctx.measureText(text).width + 34;
  const left = Math.max(10, Math.min(1270 - w, x - w / 2));
  const top = Math.max(122, y - 44);
  fillRounded(ctx, left, top, w, 32, 16, 'rgba(8, 26, 34, 0.96)', GOLD, 2);
  drawText(ctx, `\u25b8 ${text}`, left + w / 2, top + 17, {
    font: '700 16px Georgia, serif', color: '#ffe9b0', align: 'center',
  });
  ctx.restore();
}
