// The gardener: a round little figure in a wide straw hat and sage dungarees, drawn facing any of four ways,
// holding the selected tool. Pouring tips the can and sends a stream of drops and a splash onto the target plot.
import { ellipse, roundRect, shade, WATER } from './palette.js';
import { toolIcon, wateringCan } from './icons.js';

const SCALE = 1.25;
const SKIN = '#e8b48a', SHIRT = '#f1e4c8', DUNGAREE = '#5d8a62', BOOT = '#5a3a24', HAT = '#e6c46e', RIBBON = '#c4623a';

/** Draw the gardener standing at (x, y) (their feet). `pose` is idle, walk, pour, dig or pick; `t` drives motion. */
export function drawGardener(ctx, game, t) {
  const pl = game.player;
  const side = pl.dir === 'left' || pl.dir === 'right';
  const flip = pl.dir === 'left' ? -1 : 1;
  const walking = pl.pose === 'walk';
  const bob = walking ? Math.abs(Math.sin(t * 10)) * 2 : Math.sin(t * 2) * 0.6;
  ctx.save();
  ctx.translate(pl.x, pl.y);
  ctx.scale(SCALE, SCALE);
  ctx.fillStyle = 'rgba(30,18,8,0.28)';
  ellipse(ctx, 0, 0, 17, 6); ctx.fill();
  ctx.translate(0, -bob);
  if (side) ctx.scale(flip, 1);

  // legs and boots
  const stride = walking ? Math.sin(t * 10) * 4 : 0;
  ctx.fillStyle = shade(DUNGAREE, -0.2);
  ctx.fillRect(-8 + stride * 0.3, -18, 7, 14); ctx.fillRect(1 - stride * 0.3, -18, 7, 14);
  ctx.fillStyle = BOOT;
  roundRect(ctx, -9 + stride, -6, 9, 7, 3); ctx.fill();
  roundRect(ctx, 0 - stride, -6, 9, 7, 3); ctx.fill();

  // the arm that does not hold a tool
  if (pl.dir !== 'up') { ctx.fillStyle = SHIRT; roundRect(ctx, -16, -40, 7, 16, 3); ctx.fill(); ctx.fillStyle = SKIN; ellipse(ctx, -12.5, -23, 3.5, 3.5); ctx.fill(); }

  // body: shirt, dungarees with a bib and a pocket
  ctx.fillStyle = SHIRT; roundRect(ctx, -12, -44, 24, 18, 7); ctx.fill();
  ctx.fillStyle = DUNGAREE; roundRect(ctx, -12, -32, 24, 17, 5); ctx.fill();
  if (pl.dir !== 'up') {
    ctx.fillRect(-7, -40, 14, 10);
    ctx.fillStyle = shade(DUNGAREE, 0.15); ctx.fillRect(-4, -28, 8, 6);
    ctx.fillStyle = '#e8d070'; ellipse(ctx, -5, -39, 1.4, 1.4); ctx.fill(); ellipse(ctx, 5, -39, 1.4, 1.4); ctx.fill();
  }

  // head
  ctx.fillStyle = SKIN; ellipse(ctx, 0, -52, 11, 11); ctx.fill();
  if (pl.dir !== 'up') {
    const ex = side ? 4 : 0;
    ctx.fillStyle = '#3a2418';
    ellipse(ctx, ex - 4, -52, 1.6, 2); ctx.fill();
    if (!side) { ellipse(ctx, ex + 4, -52, 1.6, 2); ctx.fill(); }
    else { ellipse(ctx, ex + 3, -52, 1.6, 2); ctx.fill(); }
    ctx.fillStyle = 'rgba(220,110,90,0.45)'; ellipse(ctx, ex - 6, -47.5, 2.6, 1.7); ctx.fill(); ellipse(ctx, ex + 6, -47.5, 2.6, 1.7); ctx.fill();
    ctx.strokeStyle = '#7a3a2a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(ex, -48.5, 2.4, 0.2, Math.PI - 0.2); ctx.stroke();
  } else {
    ctx.fillStyle = '#7a4a2a'; ellipse(ctx, 0, -50, 9, 7); ctx.fill(); // hair at the back
  }
  // straw hat with a terracotta ribbon
  ctx.fillStyle = shade(HAT, -0.15); ellipse(ctx, 0, -58, 20, 7); ctx.fill();
  ctx.fillStyle = HAT; ellipse(ctx, 0, -59.5, 19, 6); ctx.fill();
  ctx.fillStyle = HAT; ctx.beginPath(); ctx.ellipse(0, -62, 10, 8, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = RIBBON; ctx.fillRect(-10, -64, 20, 3.5);
  ctx.strokeStyle = shade(HAT, -0.3); ctx.lineWidth = 0.8;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 4, -69); ctx.lineTo(i * 6, -60); ctx.stroke(); }

  // the tool arm and the tool in hand
  if (pl.dir !== 'up') toolArm(ctx, game, t);
  ctx.restore();
}

/** Where the can's rose is in world space while pouring: the stream starts here. */
export function spoutPoint(game) {
  const pl = game.player;
  const flip = pl.dir === 'left' ? -1 : 1;
  const tilt = 0.75;
  const [hx, hy] = [17, -32];
  const lx = 21 * 1.15, ly = -12 * 1.15;
  const rx = hx + 4 + lx * Math.cos(tilt) - ly * Math.sin(tilt);
  const ry = hy + lx * Math.sin(tilt) + ly * Math.cos(tilt);
  return { x: pl.x + rx * flip * SCALE, y: pl.y + ry * SCALE };
}

function toolArm(ctx, game, t) {
  const pl = game.player;
  const pouring = pl.pose === 'pour';
  const digging = pl.pose === 'dig';
  const reach = pouring || digging || pl.pose === 'pick';
  ctx.fillStyle = SHIRT;
  ctx.save();
  ctx.translate(10, -40);
  ctx.rotate(reach ? -0.9 : -0.15);
  roundRect(ctx, -3, 0, 7, 17, 3); ctx.fill();
  ctx.fillStyle = SKIN; ellipse(ctx, 0.5, 17, 3.6, 3.6); ctx.fill();
  ctx.restore();
  const hx = reach ? 22 : 15, hy = reach ? -32 : -24;
  if (game.tool === 'can') {
    const tilt = pouring ? 0.75 : 0.05 + Math.sin(t * 2) * 0.03;
    wateringCan(ctx, hx - 1, hy, 1.15, tilt, game.can.water / game.can.cap);
  } else if (game.tool === 'hoe') {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(digging ? 1.4 - Math.min(1, pl.poseT * 4) : 0.2); toolIcon(ctx, 'hoe', 0, -4, 1.3); ctx.restore();
  } else {
    toolIcon(ctx, game.tool, hx + 3, hy + 2, 0.9);
  }
}

/** The stream from the rose to the plot, and the splash where it lands. `phase` loops 0..1. */
export function drawPourStream(ctx, from, to, phase) {
  ctx.save();
  const n = 14;
  for (let i = 0; i < n; i++) {
    const u = ((i / n) + phase) % 1;
    const x = from.x + (to.x - from.x) * u;
    const y = from.y + (to.y - from.y) * u - Math.sin(u * Math.PI) * 10 + u * u * 6;
    ctx.fillStyle = i % 3 ? 'rgba(120,190,235,0.9)' : 'rgba(225,245,255,0.95)';
    ellipse(ctx, x + Math.sin(i * 7.3) * 2, y, 2.3, 3.2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(160,215,245,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.quadraticCurveTo((from.x + to.x) / 2, Math.min(from.y, to.y) - 10, to.x, to.y); ctx.stroke();
  for (let k = 0; k < 2; k++) { // splash rings
    const r = ((phase * 2 + k * 0.5) % 1);
    ctx.strokeStyle = `rgba(200,235,255,${0.85 * (1 - r)})`; ctx.lineWidth = 2;
    ellipse(ctx, to.x, to.y + 2, 6 + r * 18, 3 + r * 7); ctx.stroke();
  }
  ctx.fillStyle = WATER;
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + phase * 3; ellipse(ctx, to.x + Math.cos(a) * 12, to.y - 4 - Math.abs(Math.sin(a + phase * 6)) * 8, 1.6, 2); ctx.fill(); }
  ctx.restore();
}
