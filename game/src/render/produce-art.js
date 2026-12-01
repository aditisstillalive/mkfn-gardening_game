// Produce portraits: the picked fruit, root, flower or head of every crop, drawn from its `produce` shape and
// colours. Used on ripe plants, in the satchel, on orders and in the almanac, so a crop reads the same everywhere.
import { ellipse, shade } from './palette.js';

/** Draw crop's produce centred at (x, y), about `size` pixels across. */
export function drawProduce(ctx, crop, x, y, size, opts = {}) {
  const k = size / 24;
  const { fruit, leaf, accent } = crop.colors;
  const f = opts.green ? shade(leaf, 0.25) : fruit; // unripe fruit on a budding plant
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  switch (crop.produce) {
    case 'round': roundFruit(ctx, crop, f, leaf); break;
    case 'long': longFruit(ctx, crop, f, leaf); break;
    case 'pod': pod(ctx, f); break;
    case 'berry': berry(ctx, f, leaf, accent); break;
    case 'head': head(ctx, crop, f, leaf, accent); break;
    case 'cup': tulipCup(ctx, f, leaf); break;
    case 'pompom': pompom(ctx, f, accent); break;
    case 'bell': bells(ctx, f, leaf); break;
    case 'disc': sunDisc(ctx, f, accent); break;
    case 'ear': cornEar(ctx, f, leaf); break;
    case 'gourd': gourd(ctx, crop, f, leaf, accent); break;
    case 'tuber': tuber(ctx, f); break;
    case 'bulb': bulb(ctx, f, accent); break;
    case 'stalk': stalk(ctx, f, leaf, accent); break;
    case 'spire': spire(ctx, f, leaf, accent); break;
  }
  ctx.restore();
}

function blob(ctx, color, x, y, rx, ry, rot = 0) {
  ctx.fillStyle = color;
  ellipse(ctx, x, y, rx, ry, rot);
  ctx.fill();
}

function shine(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ellipse(ctx, x, y, r, r * 0.6, -0.6);
  ctx.fill();
}

function outline(ctx, color) {
  ctx.strokeStyle = shade(color, -0.45);
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

function roundFruit(ctx, crop, f, leaf) {
  if (crop.form === 'root') {
    ctx.strokeStyle = shade(f, -0.2);
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(2, 12, 0, 14); ctx.stroke();
  }
  ctx.fillStyle = f;
  ellipse(ctx, 0, 1, 9.5, 9);
  ctx.fill();
  outline(ctx, f);
  shine(ctx, -3.5, -2.5, 3);
  ctx.fillStyle = leaf;
  for (let i = -1; i <= 1; i++) blob(ctx, leaf, i * 3.2, -8, 2.2, 4.5, i * 0.6);
}

function longFruit(ctx, crop, f, leaf) {
  if (crop.form === 'root') { // carrot: a cone pointing down, feathery top
    ctx.fillStyle = f;
    ctx.beginPath(); ctx.moveTo(-6, -6); ctx.quadraticCurveTo(0, -9, 6, -6); ctx.lineTo(0.8, 13); ctx.lineTo(-0.8, 13); ctx.closePath();
    ctx.fill(); outline(ctx, f);
    ctx.strokeStyle = shade(f, -0.25); ctx.lineWidth = 1;
    for (const yy of [-1, 3, 7]) { ctx.beginPath(); ctx.moveTo(-3, yy); ctx.lineTo(1, yy + 0.6); ctx.stroke(); }
    ctx.strokeStyle = leaf; ctx.lineWidth = 1.8;
    for (const a of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(Math.sin(a) * 8, -7 - Math.cos(a) * 8); ctx.stroke(); }
    return;
  }
  if (crop.form === 'sprawl') { // butternut: a peanut lying on its side
    blob(ctx, f, -4, 0, 6, 5.5);
    blob(ctx, f, 5, 1, 7.5, 7.5);
    ctx.fillStyle = shade(f, 0.25); ellipse(ctx, 4, -2, 3, 2); ctx.fill();
    blob(ctx, '#6a7a3a', -10, -1, 1.5, 2);
    return;
  }
  // pepper / aubergine: a hanging teardrop under a green cap
  ctx.fillStyle = f;
  ctx.beginPath(); ctx.moveTo(-6, -5); ctx.bezierCurveTo(-9, 6, -4, 13, 0, 13); ctx.bezierCurveTo(4, 13, 9, 6, 6, -5); ctx.closePath();
  ctx.fill(); outline(ctx, f);
  shine(ctx, -2.5, 0, 2.2);
  ctx.fillStyle = '#4f7a2e';
  ctx.beginPath(); ctx.moveTo(-7, -5); ctx.lineTo(0, -1); ctx.lineTo(7, -5); ctx.lineTo(0, -8); ctx.closePath(); ctx.fill();
  ctx.fillRect(-1, -12, 2, 5);
}

function pod(ctx, f) {
  ctx.fillStyle = f;
  ctx.beginPath(); ctx.moveTo(-4, -11); ctx.quadraticCurveTo(7, -2, 2, 12); ctx.quadraticCurveTo(-4, 2, -4, -11); ctx.fill();
  outline(ctx, f);
  ctx.fillStyle = shade(f, 0.3);
  for (const t of [-5, 0, 5]) { ellipse(ctx, 1 + t * 0.12, t, 1.8, 2.2); ctx.fill(); }
}

function berry(ctx, f, leaf, accent) {
  ctx.fillStyle = f;
  ctx.beginPath(); ctx.moveTo(0, 12); ctx.bezierCurveTo(-12, 2, -9, -8, 0, -6); ctx.bezierCurveTo(9, -8, 12, 2, 0, 12); ctx.fill();
  outline(ctx, f);
  ctx.fillStyle = '#f7e07a';
  for (const [sx, sy] of [[-4, -1], [0, 1], [4, -1], [-2, 5], [2, 5], [0, -3]]) { ellipse(ctx, sx, sy, 0.8, 1.1); ctx.fill(); }
  ctx.fillStyle = leaf;
  for (const a of [-1, -0.4, 0.4, 1]) blob(ctx, leaf, Math.sin(a) * 4, -7, 3.5, 1.5, a);
  void accent;
}

function head(ctx, crop, f, leaf, accent) {
  if (crop.leaf === 'stem') { // chard: bright stems, dark crinkled leaves
    const stems = [crop.colors.fruit, accent, '#f08a3a', crop.colors.fruit];
    stems.forEach((c, i) => {
      const a = -0.6 + i * 0.4;
      ctx.strokeStyle = c; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, 11); ctx.lineTo(Math.sin(a) * 9, 11 - Math.cos(a) * 14); ctx.stroke();
      blob(ctx, leaf, Math.sin(a) * 11, 11 - Math.cos(a) * 18, 4.5, 7, a);
    });
    return;
  }
  const n = crop.leaf === 'frilly' ? 7 : 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    blob(ctx, i % 2 ? shade(leaf, -0.1) : leaf, Math.cos(a) * 6, Math.sin(a) * 5 + 1, 7, 5.5, a);
  }
  blob(ctx, f, 0, 0, 7.5, 7);
  ctx.strokeStyle = shade(leaf, -0.3); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.moveTo(-3, 4); ctx.quadraticCurveTo(0, -2, 3, -5); ctx.stroke();
  if (crop.leaf === 'frilly') {
    ctx.strokeStyle = shade(leaf, -0.35);
    for (let i = 0; i < 10; i++) { const a = i * 0.63; ctx.beginPath(); ctx.arc(Math.cos(a) * 10, Math.sin(a) * 8, 2.2, 0, Math.PI); ctx.stroke(); }
  }
}

function tulipCup(ctx, f, leaf) {
  ctx.strokeStyle = leaf; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 13); ctx.lineTo(0, 0); ctx.stroke();
  ctx.fillStyle = f;
  ctx.beginPath(); ctx.moveTo(-7, -9); ctx.lineTo(-3.5, -4); ctx.lineTo(0, -10); ctx.lineTo(3.5, -4); ctx.lineTo(7, -9);
  ctx.quadraticCurveTo(8, 3, 0, 3); ctx.quadraticCurveTo(-8, 3, -7, -9); ctx.fill();
  outline(ctx, f);
  shine(ctx, -3, -3, 1.6);
}

function pompom(ctx, f, accent) {
  for (let ring = 3; ring >= 1; ring--) {
    const r = ring * 3.3;
    for (let i = 0; i < ring * 6; i++) {
      const a = (i / (ring * 6)) * Math.PI * 2 + ring;
      blob(ctx, ring === 1 ? shade(f, 0.25) : ring === 2 ? f : shade(f, -0.12), Math.cos(a) * r, Math.sin(a) * r * 0.9, 2.8, 2, a);
    }
  }
  blob(ctx, accent, 0, 0, 2.2, 2.2);
}

function bells(ctx, f, leaf) {
  ctx.strokeStyle = leaf; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-2, 13); ctx.quadraticCurveTo(-2, -10, 6, -8); ctx.stroke();
  for (const [bx, by] of [[6, -3], [-6, 0]]) {
    blob(ctx, f, bx, by, 3.8, 5.5);
    ctx.strokeStyle = '#b8c8c0'; ctx.lineWidth = 0.8; ctx.stroke();
    blob(ctx, '#8ac06a', bx, by + 4.5, 1.6, 1);
  }
}

function sunDisc(ctx, f, accent) {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    blob(ctx, i % 2 ? f : shade(f, -0.08), Math.cos(a) * 8, Math.sin(a) * 8, 4.6, 2, a);
  }
  blob(ctx, accent, 0, 0, 6.5, 6.5);
  ctx.fillStyle = shade(accent, 0.25);
  for (let i = 0; i < 9; i++) { const a = i * 2.4; ellipse(ctx, Math.cos(a) * 3.5, Math.sin(a) * 3.5, 0.8, 0.8); ctx.fill(); }
}

function cornEar(ctx, f, leaf) {
  blob(ctx, f, 0, -1, 5.5, 11, 0.15);
  ctx.fillStyle = shade(f, -0.2);
  for (let r = -8; r <= 6; r += 3.2) for (let c = -3; c <= 3; c += 3) { ellipse(ctx, c + r * 0.08, r, 0.9, 1.1); ctx.fill(); }
  ctx.fillStyle = leaf;
  ctx.beginPath(); ctx.moveTo(1, 12); ctx.quadraticCurveTo(-11, 4, -6, -9); ctx.quadraticCurveTo(-4, 4, 1, 12); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1, 12); ctx.quadraticCurveTo(10, 3, 6, -7); ctx.quadraticCurveTo(4, 5, 1, 12); ctx.fill();
  ctx.strokeStyle = '#b8864a'; ctx.lineWidth = 1;
  for (const d of [-1.5, 0, 1.5]) { ctx.beginPath(); ctx.moveTo(d * 0.5, -11); ctx.quadraticCurveTo(d * 3, -14, d * 2, -16); ctx.stroke(); }
}

function gourd(ctx, crop, f, leaf, accent) {
  if (crop.id === 'melon') {
    blob(ctx, f, 0, 1, 11, 10);
    ctx.strokeStyle = accent; ctx.lineWidth = 2;
    for (const o of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(o * 0.5, -9); ctx.quadraticCurveTo(o * 1.6, 1, o * 0.5, 11); ctx.stroke(); }
    ctx.beginPath(); ellipse(ctx, 0, 1, 11, 10); outline(ctx, f);
    shine(ctx, -4, -3, 3);
    return;
  }
  for (const [ox, rx] of [[-6, 6], [6, 6], [-2.5, 6], [2.5, 6]]) blob(ctx, ox < 0 ? shade(f, -0.08) : f, ox, 2, rx, 9.5);
  blob(ctx, shade(f, 0.08), 0, 2, 5, 10);
  ctx.strokeStyle = shade(f, -0.3); ctx.lineWidth = 1;
  for (const o of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(o * 0.6, -7); ctx.quadraticCurveTo(o * 1.4, 2, o * 0.6, 11); ctx.stroke(); }
  ctx.fillStyle = accent; ctx.fillRect(-1.5, -12, 3, 6);
  shine(ctx, -6, -1, 2.2);
  void leaf;
}

function tuber(ctx, f) {
  blob(ctx, f, -3, 2, 7, 6, 0.3);
  blob(ctx, shade(f, 0.08), 4, -1, 6, 5.5, -0.2);
  ctx.fillStyle = shade(f, -0.35);
  for (const [ex, ey] of [[-5, 3], [-1, 5], [5, -2], [2, 1]]) { ellipse(ctx, ex, ey, 0.9, 0.7); ctx.fill(); }
}

function bulb(ctx, f, accent) {
  ctx.fillStyle = f;
  ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(2, -7, 9, -1); ctx.quadraticCurveTo(13, 9, 0, 10); ctx.quadraticCurveTo(-13, 9, -9, -1); ctx.quadraticCurveTo(-2, -7, 0, -12); ctx.fill();
  outline(ctx, f);
  ctx.strokeStyle = accent; ctx.lineWidth = 1.2;
  for (const o of [-4, 0, 4]) { ctx.beginPath(); ctx.moveTo(0, -9); ctx.quadraticCurveTo(o * 1.6, 0, o * 0.7, 9); ctx.stroke(); }
  ctx.strokeStyle = '#c8b894'; ctx.beginPath(); ctx.moveTo(-3, 10); ctx.lineTo(-4, 13); ctx.moveTo(2, 10); ctx.lineTo(3, 13); ctx.stroke();
}

function spire(ctx, f, leaf, accent) { // lavender: three stems of tight florets
  for (const [dx, a] of [[-5, -0.25], [0, 0], [5, 0.25]]) {
    ctx.save(); ctx.translate(dx * 0.4, 12); ctx.rotate(a);
    ctx.strokeStyle = leaf; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -16); ctx.stroke();
    for (let i = 0; i < 6; i++) blob(ctx, i % 2 ? f : accent, (i % 2 ? 1.3 : -1.3), -12 - i * 2.4, 2.1, 1.8);
    ctx.restore();
  }
}

function stalk(ctx, f, leaf, accent) {
  ctx.fillStyle = f; ctx.fillRect(-3.5, -2, 7, 14);
  ctx.fillStyle = accent; ctx.fillRect(-3.5, -6, 7, 5);
  for (const a of [-0.5, 0.1, 0.6]) blob(ctx, leaf, Math.sin(a) * 6, -10, 2.4, 6, a);
}
