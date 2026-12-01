// The plant artist: draws any crop at any point of its growth, procedurally, from its growth form (root, leafy,
// vine, sprawl, tall, bloom, bush) and leaf kind. Five readable stages (seed mound and marker, sprout, leafing,
// budding, ripe) and a size that keeps growing inside each stage, so growth shows from one day to the next.
import { CROP_BY_ID, stageFor } from '../data/crops.js';
import { drawProduce } from './produce-art.js';
import { ellipse, mix, shade, WOOD, WOOD_DARK } from './palette.js';

const DEAD = '#8d6b3e';

/**
 * Draw a crop whose base sits at (x, y) on the soil.
 * opts: t (seconds, for sway), wilt (0..1 drought), dead, scale, marker (draw the seed marker stake).
 */
export function drawPlant(ctx, cropId, growth, x, y, opts = {}) {
  const crop = CROP_BY_ID[cropId];
  const st = stageFor(crop, growth);
  const g = 0.3 + 0.7 * Math.min(1, growth / crop.days);
  const t = opts.t ?? 0;
  const wilt = opts.dead ? 1 : opts.wilt ?? 0;
  const leafCol = opts.dead ? DEAD : mix(crop.colors.leaf, '#b39a4e', wilt * 0.7);
  const p = { crop, st, g, wilt, dead: !!opts.dead, leaf: leafCol, sway: Math.sin(t * 1.7 + x * 0.07 + y * 0.03) * 0.05 * (1 - wilt) };
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(opts.scale ?? 1, opts.scale ?? 1);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // contact shadow
  ctx.fillStyle = 'rgba(30,18,8,0.22)';
  ellipse(ctx, 0, 1, 6 + 16 * g * (st > 0 ? 1 : 0.4), 3 + 3 * g);
  ctx.fill();
  if (st === 0) seedMound(ctx, p);
  else if (st === 1) sprout(ctx, p);
  else FORMS[crop.form](ctx, p);
  if (opts.marker && st <= 1) marker(ctx, crop);
  ctx.restore();
}

// ---- leaves ----

function leafPath(ctx, len, wid, kind) {
  ctx.beginPath();
  switch (kind) {
    case 'blade':
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(wid * 1.6, -len * 0.5, wid * 2.5, -len); ctx.quadraticCurveTo(wid * 0.4, -len * 0.5, 0, 0); break;
    case 'spike':
      ctx.moveTo(-wid * 0.5, 0); ctx.quadraticCurveTo(-wid * 0.4, -len * 0.6, 0, -len); ctx.quadraticCurveTo(wid * 0.4, -len * 0.6, wid * 0.5, 0); break;
    case 'heart':
      ctx.moveTo(0, 0); ctx.bezierCurveTo(wid * 1.3, -len * 0.05, wid * 0.9, -len * 0.8, 0, -len); ctx.bezierCurveTo(-wid * 0.9, -len * 0.8, -wid * 1.3, -len * 0.05, 0, 0); break;
    case 'lobed':
      ctx.moveTo(0, 0);
      ctx.arc(0, -len * 0.55, len * 0.42, Math.PI * 0.62, Math.PI * 0.38 + Math.PI * 2, false); break;
    case 'round':
    case 'cup':
      ctx.moveTo(0, 0); ctx.lineTo(0, -len * 0.4); ctx.arc(0, -len * 0.68, wid * 0.95, Math.PI / 2, Math.PI / 2 + Math.PI * 2); break;
    default: // soft, toothed, frilly, feather and stem leaves share the classic leaf outline
      ctx.moveTo(0, 0); ctx.bezierCurveTo(wid, -len * 0.25, wid * 0.85, -len * 0.85, 0, -len); ctx.bezierCurveTo(-wid * 0.85, -len * 0.85, -wid, -len * 0.25, 0, 0);
  }
}

function leaf(ctx, p, len, wid, angle, kind = p.crop.leaf, tone = 0) {
  ctx.save();
  ctx.rotate(angle + p.sway + Math.sign(angle || 1) * p.wilt * 0.7);
  if (kind === 'feather') {
    ctx.strokeStyle = shade(p.leaf, tone - 0.1);
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -len); ctx.stroke();
    ctx.fillStyle = shade(p.leaf, tone);
    for (let i = 1; i <= 5; i++) {
      const yy = -len * (i / 6);
      for (const sd of [-1, 1]) { ellipse(ctx, sd * wid * 0.45, yy, wid * 0.45, 1.6, sd * 0.6); ctx.fill(); }
    }
    ctx.restore();
    return;
  }
  ctx.fillStyle = shade(p.leaf, tone);
  leafPath(ctx, len, wid, kind);
  ctx.fill();
  ctx.strokeStyle = shade(p.leaf, -0.3);
  ctx.lineWidth = 1;
  ctx.stroke();
  if (kind === 'toothed' || kind === 'frilly') {
    ctx.fillStyle = shade(p.leaf, tone);
    for (let i = 1; i < 5; i++) for (const sd of [-1, 1]) { ellipse(ctx, sd * wid * 0.72 * Math.sin((i / 5) * Math.PI), -len * (i / 5.2), kind === 'frilly' ? 2.4 : 1.6, 1.6); ctx.fill(); }
  }
  if (kind !== 'spike' && kind !== 'blade') { // midrib and a highlight
    ctx.strokeStyle = shade(p.leaf, 0.28);
    ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0, -len * 0.8); ctx.stroke();
  }
  ctx.restore();
}

function stem(ctx, p, x0, y0, x1, y1, w = 2.2, col = null) {
  ctx.strokeStyle = col ?? shade(p.leaf, -0.18);
  ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 3 * p.sway * 20, (y0 + y1) / 2, x1, y1); ctx.stroke();
}

function flower(ctx, x, y, r, petal, centre = '#f2c94c') {
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; ellipse(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.9, r * 0.65, a); ctx.fill(); }
  ctx.fillStyle = centre; ellipse(ctx, x, y, r * 0.6, r * 0.6); ctx.fill();
}

function sparkle(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(255,250,210,0.95)';
  ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.25, y - r * 0.25); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.25, y + r * 0.25);
  ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.25, y + r * 0.25); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.25, y - r * 0.25);
  ctx.fill();
}

// ---- early stages, shared by every crop ----

function seedMound(ctx, p) {
  ctx.fillStyle = '#6e4a2c';
  ellipse(ctx, 0, -2, 13, 6); ctx.fill();
  ctx.fillStyle = '#86603a';
  ellipse(ctx, -2, -4, 8, 3); ctx.fill();
  ctx.fillStyle = '#f1dfae';
  for (const [sx, sy] of [[-5, -3], [1, -5], [5, -2]]) { ellipse(ctx, sx, sy, 1.6, 1.1, 0.4); ctx.fill(); }
  void p;
}

function sprout(ctx, p) {
  const h = 6 + 10 * p.g;
  stem(ctx, p, 0, 0, 0, -h, 2);
  leaf(ctx, p, 7 + 5 * p.g, 4, -1.1, 'soft', 0.15);
  leaf(ctx, p, 7 + 5 * p.g, 4, 1.1, 'soft', 0.05);
  ctx.save(); ctx.translate(0, -h + 2);
  if (p.g > 0.4) leaf(ctx, p, 6, 3, 0.1, p.crop.leaf === 'feather' ? 'feather' : 'soft', 0.2);
  ctx.restore();
}

function marker(ctx, crop) {
  ctx.fillStyle = WOOD_DARK; ctx.fillRect(15, -24, 3, 24);
  ctx.fillStyle = '#f3e6c4'; ctx.fillRect(9, -34, 15, 13);
  ctx.strokeStyle = WOOD; ctx.lineWidth = 1; ctx.strokeRect(9, -34, 15, 13);
  drawProduce(ctx, crop, 16.5, -27.5, 10);
}

// ---- growth forms (stages 2..4) ----

const FORMS = {
  root(ctx, p) {
    const { st, g, crop } = p;
    const n = st === 2 ? 4 : 7;
    const len = 14 + 20 * g;
    const kind = crop.leaf;
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - 0.5) * (kind === 'spike' ? 0.8 : 1.7);
      leaf(ctx, p, len * (0.8 + 0.25 * Math.cos(a * 2)), kind === 'spike' ? 4 : 7, a, kind, (i % 2) * 0.1);
    }
    if (st >= 3) shoulder(ctx, p); // the swelling root sits in front of its leaves
    if (st === 4 && !p.dead) sparkle(ctx, 12, -len, 4);
  },
  leafy(ctx, p) {
    const { st, g, crop } = p;
    if (crop.leaf === 'stem') { // chard: bright stems fanning upward
      const n = st === 2 ? 4 : 7;
      const cols = [crop.colors.fruit, crop.colors.accent, '#f08a3a'];
      for (let i = 0; i < n; i++) {
        const a = (i / (n - 1) - 0.5) * 1.5;
        const L = 16 + 18 * g;
        ctx.save(); ctx.rotate(a + p.sway);
        stem(ctx, p, 0, 0, 0, -L * 0.6, 2.6, p.dead ? DEAD : cols[i % 3]);
        ctx.translate(0, -L * 0.5);
        leaf(ctx, p, L * 0.7, 8, 0, 'soft', (i % 2) * 0.08);
        ctx.restore();
      }
      if (st === 4 && !p.dead) sparkle(ctx, 14, -30, 4);
      return;
    }
    if (crop.leaf === 'frilly') { // kale: upright frilled leaves
      const n = st === 2 ? 4 : 7;
      for (let i = 0; i < n; i++) leaf(ctx, p, 16 + 18 * g, 8, (i / (n - 1) - 0.5) * 1.6, 'frilly', (i % 2) * 0.12);
      if (st === 4 && !p.dead) sparkle(ctx, 14, -32, 4);
      return;
    }
    // lettuce and cabbage: a rosette that closes into a head
    const R = 7 + 13 * g;
    const n = st === 2 ? 5 : 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.3;
      ctx.fillStyle = shade(p.leaf, (i % 2 ? -0.1 : 0.02));
      ellipse(ctx, Math.cos(a) * R * 0.6, -R * 0.45 + Math.sin(a) * R * 0.32, R * 0.55, R * 0.4, a);
      ctx.fill();
      ctx.strokeStyle = shade(p.leaf, -0.3); ctx.lineWidth = 1; ctx.stroke();
    }
    if (st >= 3) {
      const hr = R * (st === 4 ? 0.62 : 0.45);
      ctx.fillStyle = p.dead ? DEAD : mix(crop.colors.fruit, '#b39a4e', p.wilt * 0.6);
      ellipse(ctx, 0, -R * 0.55, hr, hr * 0.9); ctx.fill();
      ctx.strokeStyle = shade(crop.colors.accent, -0.2); ctx.lineWidth = 1; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.arc(-hr * 0.2, -R * 0.55, hr * 0.6, 3.6, 5.2); ctx.stroke();
    }
    if (st === 4 && !p.dead) sparkle(ctx, R, -R * 1.3, 4);
  },
  vine(ctx, p) {
    const { st, g, crop } = p;
    const H = 22 + 48 * g;
    ctx.fillStyle = WOOD; ctx.fillRect(-1.6, -H - 8, 3.2, H + 8); // the cane
    ctx.fillStyle = WOOD_DARK; ctx.fillRect(-1.6, -H - 8, 3.2, 3);
    ctx.strokeStyle = shade(p.leaf, -0.2); ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, 0);
    for (let yy = 0; yy > -H; yy -= 8) ctx.lineTo(((yy / 8) % 2 ? 4 : -4) + p.sway * 30, yy - 8);
    ctx.stroke();
    const nodes = Math.round(3 + 4 * g);
    for (let i = 0; i < nodes; i++) {
      const yy = -6 - (i / nodes) * H;
      ctx.save(); ctx.translate(i % 2 ? 3 : -3, yy);
      leaf(ctx, p, 12 + 6 * g, 6, i % 2 ? 1.1 : -1.1, crop.leaf, (i % 3) * 0.06);
      ctx.restore();
    }
    if (p.dead) return;
    if (st === 3) for (let i = 0; i < 3; i++) flower(ctx, (i % 2 ? 8 : -8), -H * (0.3 + i * 0.22), 2.6, crop.colors.accent, '#f6e7a0');
    if (st >= 3) {
      const fruits = st === 4 ? 4 : 2;
      for (let i = 0; i < fruits; i++) {
        const fx = (i % 2 ? 9 : -9), fy = -H * (0.25 + i * 0.18);
        drawProduce(ctx, crop, fx, fy, crop.produce === 'pod' ? 13 : 14, { green: st === 3 });
      }
    }
    if (st === 4) sparkle(ctx, 12, -H - 6, 4.5);
  },
  sprawl(ctx, p) {
    const { st, g, crop } = p;
    const W = 12 + 22 * g;
    const n = st === 2 ? 4 : 7;
    ctx.strokeStyle = shade(p.leaf, -0.15); ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-W, -3); ctx.quadraticCurveTo(0, 4, W, -2); ctx.stroke();
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - 0.5) * 2.4;
      const sz = crop.produce === 'berry' ? 10 + 6 * g : 14 + 12 * g;
      ctx.save(); ctx.translate(Math.sin(a) * W * 0.55, -2);
      leaf(ctx, p, sz, sz * 0.5, a * 0.9, crop.leaf, (i % 2) * 0.1);
      ctx.restore();
    }
    if (p.dead) return;
    if (st === 3) {
      const petal = crop.produce === 'berry' ? crop.colors.accent : '#f5c42c';
      flower(ctx, -W * 0.4, -14, 3.4, petal, '#f39c2c');
      flower(ctx, W * 0.45, -8, 3, petal, '#f39c2c');
    }
    if (st >= 3) {
      if (crop.produce === 'berry') for (let i = 0; i < (st === 4 ? 4 : 2); i++) drawProduce(ctx, crop, -12 + i * 8, -4 - (i % 2) * 7, 10, { green: st === 3 });
      else drawProduce(ctx, crop, 3, -11, st === 4 ? (crop.produce === 'gourd' ? 42 : 28) : 15, { green: st === 3 });
    }
    if (st === 4) sparkle(ctx, W * 0.7, -26, 4.5);
  },
  tall(ctx, p) {
    const { st, g, crop } = p;
    const H = 30 + 70 * g;
    stem(ctx, p, 0, 0, p.sway * 40, -H, crop.id === 'corn' ? 3.6 : 3.2, crop.id === 'corn' ? shade(p.leaf, -0.05) : shade(p.leaf, -0.2));
    const n = Math.round(3 + 4 * g);
    for (let i = 0; i < n; i++) {
      const yy = -8 - (i / n) * H * 0.85;
      ctx.save(); ctx.translate(p.sway * 40 * (-yy / H), yy);
      if (crop.id === 'corn') leaf(ctx, p, 22 + 10 * g, 3.5, (i % 2 ? 1 : -1) * 0.9, 'blade', (i % 2) * 0.1);
      else leaf(ctx, p, 12 + 6 * g, 8, (i % 2 ? 1 : -1) * 1.2, 'heart', (i % 2) * 0.1);
      ctx.restore();
    }
    if (p.dead) return;
    const tx = p.sway * 40;
    if (crop.id === 'corn') {
      if (st >= 3) {
        ctx.strokeStyle = crop.colors.accent; ctx.lineWidth = 1.5;
        for (const a of [-0.5, -0.2, 0.15, 0.5]) { ctx.beginPath(); ctx.moveTo(tx, -H); ctx.lineTo(tx + Math.sin(a) * 10, -H - 10); ctx.stroke(); }
        drawProduce(ctx, crop, 7 + tx * 0.5, -H * 0.5, st === 4 ? 20 : 14, { green: st === 3 });
        if (st === 4) drawProduce(ctx, crop, -7 + tx * 0.4, -H * 0.36, 17);
      }
    } else if (st === 3) {
      ctx.fillStyle = '#6a9a3a'; ellipse(ctx, tx, -H - 4, 7, 6); ctx.fill();
      ctx.fillStyle = shade(crop.colors.fruit, -0.1); ellipse(ctx, tx, -H - 8, 4, 3); ctx.fill();
    } else if (st === 4) drawProduce(ctx, crop, tx, -H - 6, 30);
    if (st === 4) sparkle(ctx, 16, -H - 4, 4.5);
  },
  bloom(ctx, p) {
    const { st, g, crop } = p;
    const H = 14 + 22 * g;
    const n = st === 2 ? 3 : 5;
    for (let i = 0; i < n; i++) leaf(ctx, p, H * 0.9, crop.leaf === 'spike' ? 6 : 8, (i / (n - 1) - 0.5) * 1.1, crop.leaf === 'toothed' ? 'toothed' : 'spike', (i % 2) * 0.1);
    if (p.dead || st < 3) return;
    const heads = crop.produce === 'pompom' ? [[-8, -H - 2], [7, -H + 4], [0, -H - 10]] : crop.produce === 'bell' ? [[0, -H]]
      : crop.produce === 'spire' ? [[-9, -H + 2], [0, -H - 6], [9, -H + 2]] : [[0, -H - 4], [-9, -H + 4]];
    for (const [hx, hy] of heads) {
      stem(ctx, p, 0, 0, hx, hy + 6, 1.8);
      if (st === 3) { ctx.fillStyle = shade(crop.colors.fruit, -0.05); ellipse(ctx, hx, hy, 3.5, 6); ctx.fill(); ctx.fillStyle = shade(crop.colors.leaf, 0.1); ellipse(ctx, hx, hy + 4, 3.6, 2.4); ctx.fill(); }
      else drawProduce(ctx, crop, hx, hy, crop.produce === 'bell' ? 20 : 17);
    }
    if (st === 4) sparkle(ctx, 14, -H - 10, 4);
  },
  bush(ctx, p) {
    const { st, g, crop } = p;
    const R = 10 + 16 * g;
    const leafCol = st === 4 && !p.dead ? mix(crop.colors.leaf, '#c8b04a', 0.45) : p.leaf; // potato tops yellow when ready
    const q = { ...p, leaf: leafCol };
    for (let i = 0; i < 9; i++) {
      const a = (i / 8 - 0.5) * 2.6;
      ctx.save(); ctx.translate(Math.sin(a) * R * 0.3, -R * 0.2);
      leaf(ctx, q, R * (0.8 + 0.3 * Math.cos(a)), R * 0.4, a, 'soft', (i % 3) * 0.07);
      ctx.restore();
    }
    if (p.dead) return;
    if (st === 3) for (const [fx, fy] of [[-6, -R * 1.2], [6, -R * 1.05], [0, -R * 1.35]]) flower(ctx, fx, fy, 2.4, crop.colors.accent, '#f2d24a');
    if (st === 4) {
      drawProduce(ctx, crop, -10, 2, 13);
      drawProduce(ctx, crop, 9, 3, 11);
      sparkle(ctx, R, -R * 1.2, 4);
    }
  },
};

/** The shoulder of a root crop showing above the soil as it swells. */
function shoulder(ctx, p) {
  const { crop, st } = p;
  const col = p.dead ? DEAD : crop.colors.fruit;
  if (crop.produce === 'stalk') {
    ctx.fillStyle = col; ctx.fillRect(-4.5, -16, 9, 16);
    ctx.fillStyle = crop.colors.accent; ctx.fillRect(-4.5, -22, 9, 7);
    return;
  }
  const r = st === 4 ? 10 : 6;
  ctx.fillStyle = col;
  if (crop.produce === 'long') { // a carrot's broad orange crown
    ctx.beginPath(); ctx.moveTo(-r, -r * 0.9); ctx.quadraticCurveTo(0, -r * 1.4, r, -r * 0.9); ctx.lineTo(r * 0.55, 2); ctx.lineTo(-r * 0.55, 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(col, -0.4); ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = shade(col, -0.2);
    for (const yy of [-r * 0.6, -r * 0.2]) { ctx.beginPath(); ctx.moveTo(-r * 0.6, yy); ctx.lineTo(-r * 0.1, yy + 1); ctx.stroke(); }
    return;
  }
  ellipse(ctx, 0, -r * 0.5, r, r * 0.8); ctx.fill();
  ctx.strokeStyle = shade(col, -0.4); ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ellipse(ctx, -r * 0.35, -r * 0.75, r * 0.3, r * 0.2); ctx.fill();
}
