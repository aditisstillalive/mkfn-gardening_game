// Short-lived particles that make each action land: soil crumbs from the hoe, seeds, water droplets, leaf and
// sparkle bursts on a harvest. Positions follow a simple ballistic path from their spawn time, so a frozen
// screenshot frame shows them mid-flight.
import { ellipse } from './palette.js';

const KINDS = {
  till: { n: 12, colors: ['#7a5232', '#a07a4e', '#5e3f28'], speed: 70, lift: 90, size: 2.6, life: 0.6 },
  compost: { n: 12, colors: ['#4e3420', '#6b4a2c', '#7fae4a'], speed: 60, lift: 80, size: 2.8, life: 0.6 },
  sow: { n: 7, colors: ['#f1dfae', '#e6cc8a'], speed: 40, lift: 70, size: 2, life: 0.5 },
  water: { n: 16, colors: ['#8fd0f5', '#cfeeff', '#5aa6d8'], speed: 80, lift: 110, size: 2.4, life: 0.7 },
  refill: { n: 14, colors: ['#8fd0f5', '#cfeeff'], speed: 60, lift: 120, size: 2.4, life: 0.7 },
  harvest: { n: 14, colors: ['#6fa04b', '#9bcf5f', '#fff3b0', '#ffe27a'], speed: 110, lift: 160, size: 3.2, life: 0.8 },
};

export function spawnParticles(list, kind, x, y, t0) {
  const k = KINDS[kind];
  if (!k) return;
  for (let i = 0; i < k.n; i++) {
    const a = (i / k.n) * Math.PI * 2 + i * 0.37;
    list.push({ x, y, vx: Math.cos(a) * k.speed * (0.4 + (i % 3) * 0.3), vy: -k.lift * (0.5 + (i % 4) * 0.18), t0, life: k.life, color: k.colors[i % k.colors.length], size: k.size * (0.7 + (i % 3) * 0.25), leaf: kind === 'harvest' && i % 2 === 0 });
  }
  if (list.length > 300) list.splice(0, list.length - 300);
}

export function drawParticles(ctx, list, now) {
  for (const p of list) {
    const age = now - p.t0;
    if (age < 0 || age > p.life) continue;
    const x = p.x + p.vx * age, y = p.y + p.vy * age + 360 * age * age;
    ctx.globalAlpha = 1 - age / p.life;
    ctx.fillStyle = p.color;
    ellipse(ctx, x, y, p.size * (p.leaf ? 1.8 : 1), p.size * (p.leaf ? 0.9 : 1), age * 8 + p.vx);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
