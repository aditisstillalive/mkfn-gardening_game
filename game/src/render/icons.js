// Small pictograms for the HUD: weather, tools, coins, seed packets, the water drop. All vector, all drawn here.
import { drawProduce } from './produce-art.js';
import { ellipse, roundRect, shade, GOLD, WATER, WOOD, WOOD_DARK, INK, TERRACOTTA } from './palette.js';

export function weatherIcon(ctx, kind, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const sun = (r = 7) => {
    ctx.strokeStyle = '#f2a82a'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (r + 2), Math.sin(a) * (r + 2)); ctx.lineTo(Math.cos(a) * (r + 6), Math.sin(a) * (r + 6)); ctx.stroke(); }
    ctx.fillStyle = '#f7c83a'; ellipse(ctx, 0, 0, r, r); ctx.fill();
  };
  const cloud = (col = '#eef1f4', dx = 0, dy = 0) => {
    ctx.fillStyle = col;
    for (const [cx, cy, r] of [[-7, 3, 6], [0, -1, 8], [8, 3, 6]]) { ellipse(ctx, cx + dx, cy + dy, r, r); ctx.fill(); }
    ctx.fillRect(-7 + dx, 3 + dy, 15, 6);
  };
  switch (kind) {
    case 'sun': sun(); break;
    case 'heat': sun(8); ctx.fillStyle = '#e2502a'; ellipse(ctx, 0, 0, 4, 4); ctx.fill(); break;
    case 'cloud': ctx.save(); ctx.translate(5, -5); ctx.scale(0.6, 0.6); sun(); ctx.restore(); cloud(); break;
    case 'rain': cloud('#c9d3dc', 0, -4); ctx.strokeStyle = WATER; ctx.lineWidth = 2; for (const dx of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(dx, 8); ctx.lineTo(dx - 2, 13); ctx.stroke(); } break;
    case 'storm': cloud('#8e9aa8', 0, -4); ctx.fillStyle = '#f7d23a'; ctx.beginPath(); ctx.moveTo(1, 4); ctx.lineTo(-4, 11); ctx.lineTo(0, 11); ctx.lineTo(-2, 17); ctx.lineTo(5, 8); ctx.lineTo(1, 8); ctx.closePath(); ctx.fill(); break;
    case 'frost':
      ctx.strokeStyle = '#6aa8d8'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10); ctx.lineTo(-Math.cos(a) * 10, -Math.sin(a) * 10); ctx.stroke(); }
      break;
    case 'snow': cloud('#dfe6ee', 0, -4); ctx.fillStyle = '#fff'; for (const [dx, dy] of [[-6, 10], [1, 13], [7, 9]]) { ellipse(ctx, dx, dy, 2, 2); ctx.fill(); } break;
  }
  ctx.restore();
}

export function coin(ctx, x, y, r = 8) {
  ctx.fillStyle = shade(GOLD, -0.3); ellipse(ctx, x, y + 1.5, r, r); ctx.fill();
  ctx.fillStyle = GOLD; ellipse(ctx, x, y, r, r); ctx.fill();
  ctx.fillStyle = shade(GOLD, 0.35); ellipse(ctx, x - r * 0.25, y - r * 0.25, r * 0.45, r * 0.35); ctx.fill();
  ctx.strokeStyle = shade(GOLD, -0.35); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, Math.PI * 2); ctx.stroke();
}

export function drop(ctx, x, y, r = 6, col = WATER) {
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(x, y - r * 1.6); ctx.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x + r, y + r * 0.2);
  ctx.arc(x, y + r * 0.2, r, 0, Math.PI); ctx.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ellipse(ctx, x - r * 0.35, y, r * 0.25, r * 0.4); ctx.fill();
}

export function seedPacket(ctx, crop, x, y, w = 34, h = 42) {
  ctx.save();
  ctx.fillStyle = 'rgba(40,26,14,0.25)'; roundRect(ctx, x + 1.5, y + 2.5, w, h, 4); ctx.fill();
  ctx.fillStyle = '#f7efdc'; roundRect(ctx, x, y, w, h, 4); ctx.fill();
  ctx.fillStyle = crop.colors.leaf; ctx.fillRect(x, y + h - 11, w, 11);
  ctx.fillStyle = shade(crop.colors.fruit, 0.55); ctx.fillRect(x + 3, y + 3, w - 6, h - 17);
  ctx.strokeStyle = 'rgba(58,42,31,0.6)'; ctx.lineWidth = 1.2; roundRect(ctx, x, y, w, h, 4); ctx.stroke();
  ctx.setLineDash([2, 2]); ctx.beginPath(); ctx.moveTo(x + 2, y + 6); ctx.lineTo(x + w - 2, y + 6); ctx.stroke(); ctx.setLineDash([]);
  drawProduce(ctx, crop, x + w / 2, y + (h - 14) / 2 + 3, Math.min(w, h) * 0.6);
  ctx.restore();
}

export function toolIcon(ctx, id, x, y, s = 1, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  switch (id) {
    case 'hoe':
      ctx.strokeStyle = WOOD; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-10, 12); ctx.lineTo(8, -10); ctx.stroke();
      ctx.fillStyle = '#9aa4aa'; ctx.beginPath(); ctx.moveTo(4, -12); ctx.lineTo(14, -6); ctx.lineTo(12, -2); ctx.lineTo(5, -8); ctx.fill();
      break;
    case 'can': wateringCan(ctx, 0, 2, 0.95, 0, opts.level ?? 1); break;
    case 'seeds':
      ctx.fillStyle = '#c8a26a'; ctx.beginPath(); ctx.moveTo(-10, -4); ctx.quadraticCurveTo(-13, 13, 0, 13); ctx.quadraticCurveTo(13, 13, 10, -4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#a8824a'; ctx.fillRect(-9, -8, 18, 5);
      ctx.strokeStyle = TERRACOTTA; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, -3); ctx.lineTo(8, -3); ctx.stroke();
      ctx.fillStyle = '#f1dfae'; for (const [sx, sy] of [[-3, -11], [2, -12], [6, -10]]) { ellipse(ctx, sx, sy, 1.8, 1.2); ctx.fill(); }
      break;
    case 'basket':
      ctx.strokeStyle = WOOD_DARK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#d9a35a'; ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(13, 0); ctx.lineTo(9, 12); ctx.lineTo(-9, 12); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#a8763a'; ctx.lineWidth = 1; for (const yy of [4, 8]) { ctx.beginPath(); ctx.moveTo(-11, yy); ctx.lineTo(11, yy); ctx.stroke(); }
      ctx.fillStyle = '#e2402f'; ellipse(ctx, -4, -2, 4, 4); ctx.fill(); ctx.fillStyle = '#ee8a2c'; ellipse(ctx, 4, -2, 4, 3.5); ctx.fill();
      break;
    case 'compost':
      ctx.fillStyle = '#5a3c22'; ctx.beginPath(); ctx.moveTo(-12, 12); ctx.quadraticCurveTo(0, -12, 12, 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7a5434'; for (const [cx, cy] of [[-4, 4], [3, 1], [6, 7], [-1, 9]]) { ellipse(ctx, cx, cy, 2.4, 1.6); ctx.fill(); }
      ctx.fillStyle = '#7fae4a'; ellipse(ctx, -2, -1, 3, 1.6, -0.5); ctx.fill();
      break;
  }
  ctx.restore();
}

/** The watering can itself; `tilt` rotates it (radians, forward = positive), `level` 0..1 shows how full it is. */
export function wateringCan(ctx, x, y, s = 1, tilt = 0, level = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  const body = '#5f8fa8', dark = '#3f6a80', light = '#9cc6da';
  ctx.strokeStyle = dark; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(-1, -9, 7, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); // handle
  ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(8, -2); ctx.lineTo(20, -12); ctx.lineTo(21, -10); ctx.lineTo(9, 3); ctx.fill(); // spout
  ctx.fillStyle = dark; ellipse(ctx, 21, -12, 3, 2.2, -0.7); ctx.fill(); // rose
  ctx.fillStyle = body; roundRect(ctx, -10, -6, 19, 15, 3); ctx.fill();
  ctx.fillStyle = WATER; ctx.fillRect(-8, 7 - 12 * level, 3, 12 * level); // level window
  ctx.strokeStyle = INK; ctx.lineWidth = 0.8; ctx.strokeRect(-8, -5, 3, 12);
  ctx.fillStyle = light; ctx.fillRect(-3, -4, 9, 3);
  ctx.restore();
}
