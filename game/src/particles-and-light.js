// particles-and-light.js — dust motes in the moonbeam, candle flicker,
// pickup sparkles and the eclipse burst. All procedural canvas work with a
// seeded RNG so screenshot states (seed=1) render identically every time.

export function makeSeededRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class ParticleField {
  constructor(seed = 1) {
    this.rng = makeSeededRng(seed);
    this.motes = Array.from({ length: 70 }, () => ({
      x: this.rng() * 1280,
      y: 100 + this.rng() * 480,
      r: 0.8 + this.rng() * 1.9,
      drift: 2 + this.rng() * 7,
      phase: this.rng() * Math.PI * 2,
    }));
    this.bursts = [];
  }

  burst(x, y, color = '#ffd98a', count = 26) {
    for (let i = 0; i < count; i++) {
      const a = this.rng() * Math.PI * 2;
      const speed = 30 + this.rng() * 130;
      this.bursts.push({
        x, y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 40,
        life: 0.9 + this.rng() * 0.7,
        age: 0, color,
        r: 1.6 + this.rng() * 2.6,
      });
    }
  }

  update(dt) {
    for (const p of this.bursts) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 90 * dt; // gentle gravity, sparks settle
      p.vx *= 0.985;
    }
    this.bursts = this.bursts.filter((p) => p.age < p.life);
  }

  draw(ctx, t) {
    ctx.save();
    for (const m of this.motes) {
      const x = m.x + Math.sin(t * 0.25 + m.phase) * m.drift;
      const y = m.y + Math.cos(t * 0.18 + m.phase) * m.drift * 0.6;
      const twinkle = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.4 + m.phase * 3));
      ctx.fillStyle = `rgba(255, 233, 176, ${twinkle.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x, y, m.r, 0, Math.PI * 2); ctx.fill();
    }
    for (const p of this.bursts) {
      const fade = 1 - p.age / p.life;
      ctx.globalAlpha = Math.max(0, fade);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

// Warm radial glow used by candles, the lamp and the dawn door.
export function drawGlow(ctx, x, y, radius, color, alpha) {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
  grad.addColorStop(0, color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = grad;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

// One candle flame with a deterministic flicker (seeded by position + time,
// so a screenshot at a fixed t always looks the same).
export function drawCandleFlame(ctx, x, y, t, seedPhase = 0) {
  const flicker = Math.sin(t * 11 + seedPhase) * 0.16 + Math.sin(t * 23 + seedPhase * 2) * 0.09;
  const h = 22 * (1 + flicker);
  const lean = Math.sin(t * 7 + seedPhase) * 2.4;
  ctx.save();
  drawGlow(ctx, x, y - 8, 74, 'rgba(255, 190, 90, 0.55)', 0.85);
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath();
  ctx.moveTo(x - 6, y);
  ctx.quadraticCurveTo(x - 7, y - h * 0.6, x + lean, y - h);
  ctx.quadraticCurveTo(x + 7, y - h * 0.6, x + 6, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.ellipse(x + lean * 0.4, y - h * 0.32, 3, h * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
