// The allotment: raised beds with tagged front boards, soil that darkens when wet, every crop in depth order
// with the gardener, the well, compost bay, notice board and cart. Static ground is cached once per season.
import { hash2 } from '../core/rng.js';
import { CROP_BY_ID, stageFor } from '../data/crops.js';
import { companionBonus } from '../sim/companions.js';
import { BED_COLS, BED_ROWS, PLOT, PROPS, VIEW, bedRect } from '../data/garden-layout.js';
import { SEASONS } from '../data/seasons.js';
import { UPGRADES } from '../data/progression.js';
import { isRipe, isThirsty, pourPattern } from '../sim/garden-actions.js';
import { drawPlant } from './plant-art.js';
import { drawGardener, drawPourStream, spoutPoint } from './gardener.js';
import { drop, toolIcon, coin } from './icons.js';
import { drawProduce } from './produce-art.js';
import { ellipse, mix, roundRect, shade, text, SOIL_DRY, SOIL_WET, WOOD, WOOD_DARK, INK, PAPER, SERIF, FONT } from './palette.js';

let groundCache = { key: '', canvas: null };
let labelsOn = true;
const SHORT = ['seed', 'sprout', 'leaf', 'bud', 'ripe']; // stage words for the bed tags

export function drawGarden(ctx, game, t, view) {
  labelsOn = !view.overlay;
  const season = SEASONS[game.season];
  const key = `${season.id}`;
  if (groundCache.key !== key) groundCache = { key, canvas: paintGround(season) };
  ctx.drawImage(groundCache.canvas, 0, 0);
  if (game.weather.today === 'rain' || game.weather.today === 'storm') puddles(ctx, t);
  for (const bed of game.beds) drawBed(ctx, game, bed, t);

  // Everything that stands up is drawn back to front.
  const items = [];
  const pulse = Math.max(0, 1 - ((view.now ?? 0) - (view.wokeAt ?? -9)) / 0.7);
  for (const bed of game.beds) {
    if (bed.locked) continue;
    for (const p of bed.plots) if (p.crop) items.push({ y: p.y + PLOT * 0.8, draw: () => plantOn(ctx, p, t, p.crop.stageUp ? pulse : 0) });
  }
  items.push({ y: PROPS.well.y + 30, draw: () => well(ctx, game) });
  items.push({ y: PROPS.compost.y + PROPS.compost.h, draw: () => compostBay(ctx, game) });
  items.push({ y: PROPS.board.y + PROPS.board.h, draw: () => noticeBoard(ctx, game) });
  items.push({ y: PROPS.cart.y + PROPS.cart.h, draw: () => marketCart(ctx, game) });
  items.push({ y: game.player.y, draw: () => drawGardener(ctx, game, t) });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.draw();

  for (const bed of game.beds) if (!bed.locked) { for (const p of bed.plots) badges(ctx, p, t); bedTag(ctx, game, bed); }
  if (view.hoverPlot && !view.overlay) hoverMarker(ctx, game, view.hoverPlot, t);
  if (game.player.pose === 'pour' && game.player.target) drawPourStream(ctx, spoutPoint(game), game.player.target, (t * 1.6) % 1);
}

function plantOn(ctx, p, t, pulse) {
  const jx = (hash2(p.bed * 7 + p.c, p.r) - 0.5) * 6;
  const scale = (PLOT / 56) * (1 + Math.sin(pulse * Math.PI) * 0.22); // a crop that changed stage overnight bounces at dawn
  drawPlant(ctx, p.crop.id, p.crop.growth, p.x + PLOT / 2 + jx, p.y + PLOT * 0.8, { t, scale, wilt: Math.min(1, p.crop.dry / 2.5), dead: p.crop.dead, marker: true });
}

function badges(ctx, p, t) {
  if (!p.crop || p.crop.dead) return;
  const bx = p.x + PLOT - 10, by = p.y + 12 + Math.sin(t * 3 + p.c) * 1.5;
  if (isThirsty(p) && !p.wateredToday) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ellipse(ctx, bx, by, 8, 8); ctx.fill();
    drop(ctx, bx, by + 1, 4.2);
  }
}

/** The bed's front board: each crop with its stage and days to ripe, a moisture gauge, one companion callout. */
function bedTag(ctx, game, bed) {
  if (!labelsOn) return;
  const r = bedRect(bed), y = r.y + r.h - 4, groups = new Map();
  let wet = 0;
  const pals = [];
  for (const p of bed.plots) {
    wet += p.moisture / bed.plots.length;
    if (!p.crop || p.crop.dead) continue;
    const c = CROP_BY_ID[p.crop.id], left = Math.ceil(c.days - p.crop.growth);
    if (!(groups.get(c) <= left)) groups.set(c, left);
    const b = companionBonus(game, p);
    if (b.bees || b.basil) pals.push([p, b.bees ? 'bees: +1 pick' : 'basil: +25% growth']);
  }
  const str = [...groups].slice(0, 3).map(([c, d]) => `${c.name.split(' ').pop()} ${SHORT[stageFor(c, c.days - d)]}${d > 0 ? ` ${d}d` : ''}`).join(' · ');
  ctx.font = `800 12px ${FONT}`;
  text(ctx, str, r.x + r.w / 2, y, { size: Math.min(12, 12 * (r.w - 28) / ctx.measureText(str).width), color: '#fff3d6', align: 'center', weight: '800' });
  for (const [c, f] of [['#2b1c10', 1], ['#5fb0e0', Math.min(1, wet)]]) { ctx.fillStyle = c; ctx.fillRect(r.x + 8, r.y + r.h - 19, (r.w - 16) * f, 4); }
  if (pals.length) { // a companion callout on the bed's top rim, over the middle plot that profits
    const [p, s] = pals[pals.length >> 1], x = p.x + PLOT / 2;
    ctx.font = `800 11px ${FONT}`;
    const w = ctx.measureText(s).width + 12;
    ctx.fillStyle = '#f4cf52'; roundRect(ctx, x - w / 2, r.y - 9, w, 17, 8); ctx.fill();
    text(ctx, s, x, r.y + 3, { size: 11, color: INK, align: 'center', weight: '800' });
  }
}

// ---- ground ----

function paintGround(season) {
  const c = document.createElement('canvas');
  c.width = VIEW.w; c.height = VIEW.h;
  const g = c.getContext('2d');
  g.fillStyle = season.grass[0];
  g.fillRect(0, 0, VIEW.w, VIEW.h);
  for (let i = 0; i < 2600; i++) { // grass texture: soft blobs then blades
    const x = hash2(i, 1) * VIEW.w, y = hash2(i, 2) * VIEW.h;
    g.fillStyle = season.grass[1 + (i % 2)];
    ellipse(g, x, y, 3 + hash2(i, 3) * 9, 2 + hash2(i, 4) * 4); g.fill();
  }
  g.strokeStyle = shade(season.grass[0], -0.18); g.lineWidth = 1.2;
  for (let i = 0; i < 1800; i++) {
    const x = hash2(i, 5) * VIEW.w, y = hash2(i, 6) * VIEW.h;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (hash2(i, 7) - 0.5) * 4, y - 4 - hash2(i, 8) * 4); g.stroke();
  }
  // gravel walks around and between the beds
  g.fillStyle = season.id === 'winter' ? '#d9d6cc' : '#d8c59c';
  roundRect(g, 22, 94, 956, 488, 26); g.fill();
  g.strokeStyle = 'rgba(90,70,40,0.25)'; g.lineWidth = 3; g.stroke();
  for (let i = 0; i < 2200; i++) {
    const x = 28 + hash2(i, 11) * 944, y = 98 + hash2(i, 12) * 480;
    g.fillStyle = hash2(i, 13) > 0.5 ? 'rgba(120,96,60,0.35)' : 'rgba(255,250,235,0.5)';
    ellipse(g, x, y, 1 + hash2(i, 14) * 2, 1 + hash2(i, 15) * 1.5); g.fill();
  }
  // stepping stones toward the well and the cart
  for (const [sx, sy] of [[150, 604], [186, 622], [800, 604], [760, 614], [480, 604], [520, 622]]) {
    g.fillStyle = '#b9b2a2'; ellipse(g, sx, sy, 16, 9); g.fill();
    g.fillStyle = '#cfc8b8'; ellipse(g, sx - 2, sy - 2, 12, 6); g.fill();
  }
  hedge(g, season);
  cottage(g, season);
  flowerBorder(g, season);
  if (season.id === 'winter') for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,255,255,0.7)'; ellipse(g, hash2(i, 31) * VIEW.w, 560 + hash2(i, 32) * 240, 8 + hash2(i, 33) * 26, 4 + hash2(i, 34) * 9); g.fill(); }
  if (season.id === 'autumn') for (let i = 0; i < 160; i++) { g.fillStyle = ['#d9743a', '#c9502a', '#e6a23a'][i % 3]; ellipse(g, hash2(i, 41) * VIEW.w, hash2(i, 42) * VIEW.h, 3, 1.8, hash2(i, 43) * 3); g.fill(); }
  return c;
}

function hedge(g, season) {
  const leaf = season.id === 'autumn' ? ['#6f7a32', '#8a7a2e', '#a0662a'] : season.id === 'winter' ? ['#5e7266', '#6c8072', '#e9eef0'] : ['#3f7036', '#4c8040', '#5a9048'];
  g.fillStyle = shade(leaf[0], -0.25); g.fillRect(0, 0, VIEW.w, 70);
  for (let i = 0; i < 160; i++) {
    const x = hash2(i, 21) * VIEW.w, y = 8 + hash2(i, 22) * 62;
    g.fillStyle = leaf[i % 3];
    ellipse(g, x, y, 16 + hash2(i, 23) * 14, 12 + hash2(i, 24) * 8); g.fill();
  }
  if (season.id === 'spring' || season.id === 'summer') for (let i = 0; i < 40; i++) { g.fillStyle = season.id === 'spring' ? '#f4c6d6' : '#f7f0d0'; ellipse(g, hash2(i, 25) * 840, 10 + hash2(i, 26) * 55, 2.5, 2.5); g.fill(); }
  // picket fence along the hedge foot
  g.fillStyle = '#efe4cc';
  for (let x = 6; x < 860; x += 18) { g.fillRect(x, 64, 10, 26); g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 5, 58); g.lineTo(x + 10, 64); g.fill(); }
  g.fillRect(0, 70, 860, 5); g.fillRect(0, 82, 860, 5);
  g.fillStyle = 'rgba(70,50,30,0.25)'; g.fillRect(0, 90, 860, 4);
}

function cottage(g, season) {
  const x = 860, y = 0;
  g.fillStyle = '#e9dcc0'; g.fillRect(x, y + 30, 140, 70); // wall
  g.fillStyle = '#c4623a'; g.beginPath(); g.moveTo(x - 10, y + 36); g.lineTo(x + 70, y - 14); g.lineTo(x + 150, y + 36); g.closePath(); g.fill(); // roof
  g.fillStyle = '#a84e2c'; for (let r = 0; r < 4; r++) g.fillRect(x - 6 + r * 4, y + 30 - r * 12, 152 - r * 8, 2.5);
  if (season.id === 'winter') { g.fillStyle = '#f4f8fb'; g.beginPath(); g.moveTo(x - 10, y + 36); g.lineTo(x + 70, y - 14); g.lineTo(x + 150, y + 36); g.lineTo(x + 150, y + 28); g.lineTo(x + 70, y - 8); g.lineTo(x - 10, y + 28); g.fill(); }
  g.fillStyle = '#6b4526'; roundRect(g, x + 22, y + 52, 26, 48, 4); g.fill(); // door
  g.fillStyle = '#e8b040'; ellipse(g, x + 43, y + 78, 2, 2); g.fill();
  g.fillStyle = '#9fd0e6'; g.fillRect(x + 78, y + 50, 34, 26);
  g.strokeStyle = '#6b4526'; g.lineWidth = 3; g.strokeRect(x + 78, y + 50, 34, 26);
  g.beginPath(); g.moveTo(x + 95, y + 50); g.lineTo(x + 95, y + 76); g.moveTo(x + 78, y + 63); g.lineTo(x + 112, y + 63); g.stroke();
  g.fillStyle = '#c4623a'; g.fillRect(x + 74, y + 77, 42, 8); // window box
  for (let i = 0; i < 6; i++) { g.fillStyle = ['#e8506a', '#f7c22a', '#f4f0f0'][i % 3]; ellipse(g, x + 78 + i * 7, y + 76, 3, 3); g.fill(); }
}

function flowerBorder(g, season) {
  const cols = { spring: ['#f4c6d6', '#f7e27a', '#c9a8e8'], summer: ['#e8506a', '#f7a23a', '#f7f0d0'], autumn: ['#d9743a', '#a8406a', '#e6c23a'], winter: ['#f4f8fb', '#c8d8e8', '#e8eef4'] }[season.id];
  for (let i = 0; i < 70; i++) {
    const x = 20 + i * 14 + hash2(i, 51) * 6, y = 590 + hash2(i, 52) * 10;
    if (x > 300 && x < 700 && y > 594) continue;
    g.fillStyle = shade(season.grass[0], -0.25); ellipse(g, x, y + 4, 7, 4); g.fill();
    g.fillStyle = cols[i % 3]; ellipse(g, x, y, 3.2, 3.2); g.fill();
  }
}

function puddles(ctx, t) {
  ctx.fillStyle = 'rgba(120,160,190,0.35)';
  for (const [x, y, rx] of [[320, 320, 26], [660, 560, 34], [180, 548, 22], [640, 330, 18]]) {
    ellipse(ctx, x, y, rx, rx * 0.35); ctx.fill();
    ctx.strokeStyle = 'rgba(230,245,255,0.5)'; ctx.lineWidth = 1;
    ellipse(ctx, x + Math.sin(t * 3 + x) * 6, y, ((t * 0.8 + x / 100) % 1) * rx * 0.8, ((t * 0.8 + x / 100) % 1) * rx * 0.28); ctx.stroke();
  }
}

// ---- beds and soil ----

function drawBed(ctx, game, bed, t) {
  const r = bedRect(bed);
  ctx.fillStyle = 'rgba(40,26,12,0.3)'; roundRect(ctx, r.x + 4, r.y + 8, r.w, r.h, 6); ctx.fill();
  ctx.fillStyle = WOOD_DARK; roundRect(ctx, r.x, r.y + r.h - 16, r.w, 16, 4); ctx.fill(); // front face
  ctx.fillStyle = WOOD; roundRect(ctx, r.x, r.y, r.w, r.h - 12, 6); ctx.fill();
  ctx.strokeStyle = shade(WOOD, -0.3); ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(r.x + 3, r.y + r.h - 14 + i * 3.5); ctx.lineTo(r.x + r.w - 3, r.y + r.h - 14 + i * 3.5); ctx.stroke(); }
  if (bed.locked) { lockedBed(ctx, bed, r); return; }
  for (const p of bed.plots) soil(ctx, p);
  if (game.upgrades.coldframe && bed.index < 2) {
    ctx.strokeStyle = 'rgba(230,245,255,0.7)'; ctx.lineWidth = 2;
    roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 20, 6); ctx.stroke();
  }
  if (game.upgrades.sprinkler && bed.index < 2) {
    const sx = r.x + r.w - 10, sy = r.y + 8;
    ctx.fillStyle = '#7a8a94'; ctx.fillRect(sx - 2, sy - 10, 4, 12);
    ctx.fillStyle = 'rgba(160,215,245,0.6)';
    for (let i = 0; i < 5; i++) { const a = Math.PI * (0.55 + i * 0.1) + Math.sin(t * 2) * 0.2; ellipse(ctx, sx + Math.cos(a) * 14, sy - 10 + Math.sin(a) * -6, 1.4, 1.4); ctx.fill(); }
  }
}

function soil(ctx, p) {
  const m = Math.min(1, p.moisture);
  const base = p.tilled ? mix(SOIL_DRY, SOIL_WET, m) : mix('#a98e62', '#7a5e3e', m * 0.5);
  ctx.fillStyle = base;
  ctx.fillRect(p.x + 1, p.y + 1, PLOT - 2, PLOT - 2);
  if (p.tilled) {
    for (let i = 0; i < 3; i++) { // furrows: a dark groove and its lit ridge
      const yy = p.y + PLOT * (0.22 + i * 0.29);
      ctx.strokeStyle = shade(base, -0.22); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(p.x + 6, yy); ctx.lineTo(p.x + PLOT - 6, yy); ctx.stroke();
      ctx.strokeStyle = shade(base, 0.12); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(p.x + 6, yy + 2.5); ctx.lineTo(p.x + PLOT - 6, yy + 2.5); ctx.stroke();
    }
  } else {
    ctx.fillStyle = 'rgba(110,150,70,0.55)';
    for (let i = 0; i < 6; i++) { ellipse(ctx, p.x + 8 + hash2(p.c * 9 + i, p.r + p.bed * 5) * 40, p.y + 8 + hash2(i, p.c + p.r * 4 + p.bed) * 40, 3, 2); ctx.fill(); }
  }
  if (m > 0.55 && p.tilled) { // wet sheen
    ctx.fillStyle = `rgba(190,220,240,${(m - 0.55) * 0.35})`;
    ellipse(ctx, p.x + 20, p.y + 20, 12, 5, -0.3); ctx.fill();
  }
  if (p.fertility > 0.75) { // rich crumbly soil
    ctx.fillStyle = 'rgba(40,24,10,0.6)';
    for (let i = 0; i < 7; i++) { ellipse(ctx, p.x + 6 + hash2(i, p.c * 5 + p.r + p.bed * 13) * 44, p.y + 6 + hash2(i + 9, p.c + p.r * 3 + p.bed) * 44, 1.8, 1.3); ctx.fill(); }
  } else if (p.fertility < 0.3) { // tired, cracked soil
    ctx.strokeStyle = 'rgba(230,210,170,0.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(p.x + 10, p.y + 40); ctx.lineTo(p.x + 22, p.y + 32); ctx.lineTo(p.x + 30, p.y + 42); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(50,30,15,0.25)'; ctx.lineWidth = 1;
  ctx.strokeRect(p.x + 0.5, p.y + 0.5, PLOT - 1, PLOT - 1);
}

function lockedBed(ctx, bed, r) {
  ctx.fillStyle = '#8fa860'; ctx.fillRect(bed.x, bed.y, BED_COLS * PLOT, BED_ROWS * PLOT);
  for (let i = 0; i < 60; i++) { ctx.fillStyle = i % 2 ? '#7a9a50' : '#a0b870'; ellipse(ctx, bed.x + hash2(i, 61) * BED_COLS * PLOT, bed.y + hash2(i, 62) * BED_ROWS * PLOT, 7, 4); ctx.fill(); }
  const u = UPGRADES.find((x) => x.id === 'bed6');
  ctx.fillStyle = WOOD_DARK; ctx.fillRect(r.x + r.w / 2 - 3, r.y + 70, 6, 50);
  ctx.fillStyle = PAPER; roundRect(ctx, r.x + r.w / 2 - 58, r.y + 40, 116, 46, 6); ctx.fill();
  ctx.strokeStyle = WOOD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'Build this bed', r.x + r.w / 2, r.y + 58, { size: 13, align: 'center', font: SERIF });
  coin(ctx, r.x + r.w / 2 - 22, r.y + 74, 6);
  text(ctx, `${u.cost}  (M)`, r.x + r.w / 2 - 12, r.y + 79, { size: 13, color: INK });
}

// ---- props ----

function well(ctx, game) {
  const { x, y } = PROPS.well;
  ctx.fillStyle = 'rgba(30,18,8,0.25)'; ellipse(ctx, x + 4, y + 30, 44, 12); ctx.fill();
  ctx.fillStyle = '#9a9488'; ctx.fillRect(x - 36, y - 6, 72, 34);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { ctx.fillStyle = (r + c) % 2 ? '#aaa496' : '#8c867a'; ctx.fillRect(x - 36 + c * 12 + (r % 2) * 6, y - 4 + r * 11, 11, 10); }
  ctx.fillStyle = '#6f6a60'; ellipse(ctx, x, y - 6, 36, 11); ctx.fill();
  ctx.fillStyle = '#3c6c88'; ellipse(ctx, x, y - 6, 29, 7.5); ctx.fill();
  ctx.fillStyle = 'rgba(200,235,255,0.5)'; ellipse(ctx, x - 8, y - 8, 9, 2); ctx.fill();
  ctx.fillStyle = WOOD_DARK; ctx.fillRect(x - 34, y - 52, 6, 48); ctx.fillRect(x + 28, y - 52, 6, 48);
  ctx.fillStyle = '#c4623a'; ctx.beginPath(); ctx.moveTo(x - 44, y - 46); ctx.lineTo(x, y - 70); ctx.lineTo(x + 44, y - 46); ctx.closePath(); ctx.fill();
  ctx.fillStyle = WOOD; ctx.fillRect(x - 30, y - 40, 60, 4);
  ctx.strokeStyle = '#d8c8a0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y - 38); ctx.lineTo(x, y - 18); ctx.stroke();
  ctx.fillStyle = WOOD; ctx.fillRect(x - 6, y - 20, 12, 10);
  label(ctx, x, y + 44, game.can.water < game.can.cap ? 'Well: refill' : 'Well');
}

function compostBay(ctx, game) {
  const { x, y, w, h } = PROPS.compost;
  ctx.fillStyle = 'rgba(30,18,8,0.25)'; ctx.fillRect(x + 4, y + h - 4, w, 8);
  ctx.fillStyle = '#4e3420'; ctx.fillRect(x, y + 10, w, h - 10);
  const fill = Math.min(1, game.compost / 9);
  ctx.fillStyle = '#5a3c22'; ellipse(ctx, x + w / 2, y + h - 12 - fill * 22, w / 2 - 6, 8 + fill * 8); ctx.fill();
  ctx.fillStyle = '#7fae4a'; for (let i = 0; i < 5; i++) { ellipse(ctx, x + 18 + i * 14, y + h - 18 - fill * 24, 4, 2, i); ctx.fill(); }
  ctx.fillStyle = WOOD;
  for (let i = 0; i < 4; i++) ctx.fillRect(x, y + 16 + i * 11, w, 7);
  ctx.fillRect(x - 3, y + 8, 7, h - 6); ctx.fillRect(x + w - 4, y + 8, 7, h - 6);
  label(ctx, x + w / 2, y + h + 16, `Compost x${game.compost}`);
}

function noticeBoard(ctx, game) {
  const { x, y, w, h } = PROPS.board;
  ctx.fillStyle = WOOD_DARK; ctx.fillRect(x + 6, y + 20, 5, h); ctx.fillRect(x + w - 11, y + 20, 5, h);
  ctx.fillStyle = WOOD; roundRect(ctx, x, y, w, 46, 4); ctx.fill();
  const notes = game.orders.slice(0, 3);
  notes.forEach((o, i) => {
    ctx.save(); ctx.translate(x + 14 + i * 21, y + 22); ctx.rotate((i - 1) * 0.12);
    ctx.fillStyle = '#f7efdc'; ctx.fillRect(-9, -14, 18, 26);
    drawProduce(ctx, CROP_BY_ID[o.crop], 0, -2, 12);
    ctx.fillStyle = '#c4623a'; ellipse(ctx, 0, -13, 2, 2); ctx.fill();
    ctx.restore();
  });
  label(ctx, x + w / 2, y + h + 16, 'Orders');
}

function marketCart(ctx, game) {
  const { x, y, w, h } = PROPS.cart;
  ctx.fillStyle = 'rgba(30,18,8,0.25)'; ellipse(ctx, x + w / 2, y + h, w / 2 + 6, 10); ctx.fill();
  ctx.fillStyle = WOOD_DARK; ctx.fillRect(x + 4, y + 24, 4, 46); ctx.fillRect(x + w - 8, y + 24, 4, 46);
  // striped awning
  for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#f6ecd6' : '#c4623a'; ctx.fillRect(x - 6 + i * ((w + 12) / 8), y, (w + 12) / 8 + 0.5, 20); }
  for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#f6ecd6' : '#c4623a'; ctx.beginPath(); ctx.arc(x - 6 + (i + 0.5) * ((w + 12) / 8), y + 20, (w + 12) / 16, 0, Math.PI); ctx.fill(); }
  ctx.fillStyle = WOOD; ctx.fillRect(x, y + 46, w, 26);
  ctx.fillStyle = shade(WOOD, -0.25); ctx.fillRect(x, y + 66, w, 6);
  // crates of today's best stock
  const stock = Object.entries(game.harvest).filter(([, n]) => n > 0).slice(0, 4);
  stock.forEach(([id], i) => {
    ctx.fillStyle = '#b98a54'; ctx.fillRect(x + 6 + i * 30, y + 34, 26, 14);
    for (let k = 0; k < 3; k++) drawProduce(ctx, CROP_BY_ID[id], x + 12 + i * 30 + k * 7, y + 32 - (k % 2) * 3, 11);
  });
  ctx.fillStyle = '#3a2418'; for (const wx of [x + 18, x + w - 18]) { ellipse(ctx, wx, y + h - 4, 11, 11); ctx.fill(); ctx.fillStyle = WOOD; ellipse(ctx, wx, y + h - 4, 5, 5); ctx.fill(); ctx.fillStyle = '#3a2418'; }
  label(ctx, x + w / 2, y + h + 22, 'Market (M)');
}

function label(ctx, x, y, str) {
  if (!labelsOn) return; // world labels step aside while a panel is open
  ctx.font = `700 12px ${FONT}`;
  const w = ctx.measureText(str).width + 14;
  ctx.fillStyle = 'rgba(58,42,31,0.72)'; roundRect(ctx, x - w / 2, y - 13, w, 18, 9); ctx.fill();
  text(ctx, str, x, y, { size: 12, color: '#fbf3e0', align: 'center', weight: '700' });
}

function hoverMarker(ctx, game, p, t) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 6);
  ctx.save();
  const reach = game.tool === 'can' && !isRipe(p) ? pourPattern(game, p) : [p];
  ctx.strokeStyle = `rgba(255,248,220,${0.65 + pulse * 0.35})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 5]);
  ctx.lineDashOffset = -t * 20;
  for (const q of reach) { roundRect(ctx, q.x + 3, q.y + 3, PLOT - 6, PLOT - 6, 8); ctx.stroke(); }
  ctx.setLineDash([]);
  toolIcon(ctx, isRipe(p) ? 'basket' : game.tool, p.x + PLOT - 6, p.y + 4, 0.7);
  ctx.restore();
}

