// How the gardener moves: WASD / arrow walking with collision against the bed frames, a quick auto-walk to the
// edge of the bed when a plot is clicked, facing, and the timers that end a pour, dig or pick.
import { BEDS, BED_COLS, PLOT, WALK, bedRect } from '../data/garden-layout.js';

const SPEED = 230;

function blocked(game, x, y) {
  if (x < WALK.x0 || x > WALK.x1 || y < WALK.y0 || y > WALK.y1) return true;
  for (const b of BEDS) {
    const r = bedRect(b);
    if (x > r.x + 4 && x < r.x + r.w - 4 && y > r.y + 10 && y < r.y + r.h + 4) return true;
  }
  return false;
}

export function updateGardener(game, keys, dt) {
  const pl = game.player;
  let dx = 0, dy = 0;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) dx -= 1;
  if (keys.has('ArrowRight') || keys.has('KeyD')) dx += 1;
  if (keys.has('ArrowUp') || keys.has('KeyW')) dy -= 1;
  if (keys.has('ArrowDown') || keys.has('KeyS')) dy += 1;
  if (dx || dy) {
    pl.tx = null;
    const len = Math.hypot(dx, dy);
    step(game, (dx / len) * SPEED * dt, (dy / len) * SPEED * dt);
  } else if (pl.tx !== null) { // auto-walk to the spot chosen by a click; it steps over bed corners
    const ddx = pl.tx - pl.x, ddy = pl.ty - pl.y, d = Math.hypot(ddx, ddy);
    if (d < 3) { pl.tx = null; face(pl, pl.faceX - pl.x, pl.faceY - pl.y); }
    else {
      const s = Math.min(d, SPEED * 1.4 * dt);
      pl.x += (ddx / d) * s; pl.y += (ddy / d) * s;
      face(pl, ddx, ddy);
    }
  }
  const moving = dx || dy || pl.tx !== null;
  if (pl.pose === 'idle' || pl.pose === 'walk') pl.pose = moving ? 'walk' : 'idle';
  else {
    pl.poseT += dt;
    if (pl.poseT >= (pl.poseLen ?? 0.4)) { pl.pose = 'idle'; pl.target = null; }
  }
}

function step(game, dx, dy) {
  const pl = game.player;
  if (!blocked(game, pl.x + dx, pl.y)) pl.x += dx;
  if (!blocked(game, pl.x, pl.y + dy)) pl.y += dy;
  face(pl, dx, dy);
}

function face(pl, dx, dy) {
  if (Math.abs(dx) > Math.abs(dy)) pl.dir = dx < 0 ? 'left' : 'right';
  else if (dy) pl.dir = dy < 0 ? 'up' : 'down';
}

/** Walk to the path beside a plot's bed, then face it: the side nearest the plot's column. */
export function walkToPlot(game, plot) {
  const bed = game.beds[plot.bed];
  const left = plot.c < BED_COLS / 2;
  const pl = game.player;
  pl.tx = left ? bed.x - 30 : bed.x + BED_COLS * PLOT + 30;
  pl.ty = plot.y + PLOT * 0.85;
  pl.faceX = plot.x + PLOT / 2;
  pl.faceY = plot.y + PLOT / 2;
  pl.dir = left ? 'right' : 'left';
}

export function walkTo(game, x, y) {
  const pl = game.player;
  pl.tx = x; pl.ty = y; pl.faceX = x; pl.faceY = y - 20;
}

/** The plot just in front of the gardener: what Space works when the mouse is away from the beds. */
export function facingPoint(game) {
  const pl = game.player;
  const d = { left: [-40, -16], right: [40, -16], up: [0, -50], down: [0, 26] }[pl.dir];
  return { x: pl.x + d[0], y: pl.y + d[1] };
}
