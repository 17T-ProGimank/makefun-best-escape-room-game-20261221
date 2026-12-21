// particles.js — drifting dust motes in the moonbeam and brass-spark bursts on every unlock.
export class Particles {
  constructor(seed = 1) {
    this.motes = []; this.bursts = []; let s = seed * 7919 + 13;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) this.motes.push({ x: rnd() * 1280, y: 90 + rnd() * 480, r: 0.8 + rnd() * 1.8, v: 2 + rnd() * 6, p: rnd() * 6.28 });
  }
  burst(x, y, color = '#ffd98a', n = 42) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, sp = 40 + Math.random() * 190;
      this.bursts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 0.9, color });
    }
  }
  update(dt, t) {
    for (const m of this.motes) { m.y -= m.v * dt; m.x += Math.sin(t * 0.7 + m.p) * 6 * dt; if (m.y < 84) { m.y = 580; m.x = Math.random() * 1280; } }
    for (const b of this.bursts) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 260 * dt; b.life -= dt; }
    this.bursts = this.bursts.filter(b => b.life > 0);
  }
  draw(g) {
    g.save();
    for (const m of this.motes) { g.globalAlpha = 0.16 + 0.12 * Math.sin(m.p); g.fillStyle = '#ffe9bb'; g.beginPath(); g.arc(m.x, m.y, m.r, 0, 6.283); g.fill(); }
    for (const b of this.bursts) { g.globalAlpha = Math.max(0, b.life); g.fillStyle = b.color; g.beginPath(); g.arc(b.x, b.y, 2.6, 0, 6.283); g.fill(); }
    g.restore();
  }
}
