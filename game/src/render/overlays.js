// Full panels over the garden: the Seed Almanac (every crop at every stage, with its planning numbers), the
// village Market (price board with trends, seed stall, upgrade bench), the night's ledger card and the title/help
// card. The HUD stays visible beside them; clickable rows register hit boxes in view.hits.
import { CROPS, coinsPerDay } from '../data/crops.js';
import { SEASONS, WEATHER, FESTIVALS } from '../data/seasons.js';
import { TOOLS, UPGRADES } from '../data/progression.js';
import { canBuyUpgrade, seedPrice } from '../sim/market.js';
import { drawPlant } from './plant-art.js';
import { drawProduce } from './produce-art.js';
import { coin, drop, weatherIcon, toolIcon } from './icons.js';
import { card, roundRect, text, shade, ellipse, INK, PAPER, PAPER_DARK, TERRACOTTA, SAGE, SERIF, PLUM, GOLD } from './palette.js';

const BOX = { x: 18, y: 82, w: 964, h: 636 };

function frame(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(30,20,10,0.45)'; ctx.fillRect(0, 0, 1000, 800);
  card(ctx, BOX.x, BOX.y, BOX.w, BOX.h, PAPER, 14);
  ctx.fillStyle = PLUM; roundRect(ctx, BOX.x, BOX.y, BOX.w, 44, 14); ctx.fill(); ctx.fillRect(BOX.x, BOX.y + 30, BOX.w, 14);
  text(ctx, title, BOX.x + 18, BOX.y + 31, { size: 24, font: SERIF, weight: '700', color: '#fbf0dc' });
  text(ctx, subtitle, BOX.x + BOX.w - 16, BOX.y + 28, { size: 13, align: 'right', color: '#f0dcc8', weight: '700' });
}

const SEASON_COL = Object.fromEntries(SEASONS.map((s) => [s.id, s.color]));

function seasonDots(ctx, crop, x, y) {
  SEASONS.forEach((s, i) => {
    ctx.fillStyle = crop.seasons.includes(s.id) ? s.color : 'rgba(58,42,31,0.12)';
    ellipse(ctx, x + i * 11, y, 4.2, 4.2); ctx.fill();
  });
}

// ---- Seed Almanac ----

export function drawAlmanac(ctx, game, view, t) {
  const season = SEASONS[game.season];
  const inSeason = CROPS.filter((c) => c.seasons.includes(season.id)).length;
  frame(ctx, 'Seed Almanac', `${CROPS.length} crops · 5 growth stages · ${inSeason} sow now in ${season.name}`);
  const perCol = Math.ceil(CROPS.length / 2);
  const colW = 474, rowH = 540 / perCol, x0 = BOX.x + 8, y0 = BOX.y + 70;
  text(ctx, 'crop · seasons', x0 + 8, y0 - 10, { size: 10.5, color: shade(INK, 0.4), weight: '800' });
  for (const cx of [x0, x0 + colW]) {
    text(ctx, 'crop · seasons', cx + 8, y0 - 10, { size: 10.5, color: shade(INK, 0.4), weight: '800' });
    text(ctx, 'seed › sprout › leaf › bud › ripe', cx + 128, y0 - 10, { size: 10.5, color: shade(INK, 0.4), weight: '800' });
    text(ctx, 'days  water  c/day', cx + 358, y0 - 10, { size: 10.5, color: shade(INK, 0.4), weight: '800' });
  }
  const best = Math.max(...CROPS.map(coinsPerDay));
  CROPS.forEach((c, i) => {
    const col = Math.floor(i / perCol), row = i % perCol;
    const x = x0 + col * colW, y = y0 + row * rowH;
    const now = c.seasons.includes(season.id);
    ctx.fillStyle = row % 2 ? 'rgba(232,216,182,0.55)' : 'rgba(255,250,236,0.7)';
    roundRect(ctx, x, y, colW - 8, rowH - 3, 6); ctx.fill();
    if (now) { ctx.fillStyle = SEASON_COL[season.id]; ctx.fillRect(x, y + 4, 4, rowH - 11); }
    drawProduce(ctx, c, x + 20, y + rowH / 2 - 1, 22);
    text(ctx, c.name, x + 38, y + 16, { size: 13, weight: '800', color: now ? INK : shade(INK, 0.22) });
    seasonDots(ctx, c, x + 42, y + 28);
    if (c.regrow) text(ctx, `↻${c.regrow}d`, x + 90, y + 32, { size: 10.5, color: SAGE, weight: '800' });
    ctx.save();
    ctx.beginPath(); ctx.rect(x + 124, y, 234, rowH - 3); ctx.clip();
    for (let s = 0; s < 5; s++) {
      const g = [0.4, c.days * 0.27, c.days * 0.55, c.days * 0.85, c.days][s];
      drawPlant(ctx, c.id, g, x + 148 + s * 47, y + rowH - 6, { t, scale: c.form === 'tall' ? 0.34 : c.form === 'vine' ? 0.42 : 0.56 });
    }
    ctx.restore();
    text(ctx, `${c.days}`, x + 370, y + 24, { size: 14, weight: '800', align: 'center' });
    for (let k = 0; k < Math.round(c.water * 6); k++) drop(ctx, x + 392 + k * 7, y + 20, 2.6);
    const cpd = coinsPerDay(c);
    ctx.fillStyle = '#e2d2ae'; roundRect(ctx, x + 428, y + 26, 34, 5, 2); ctx.fill();
    ctx.fillStyle = GOLD; roundRect(ctx, x + 428, y + 26, 34 * cpd / best, 5, 2); ctx.fill();
    text(ctx, cpd.toFixed(1), x + 462, y + 20, { size: 12.5, weight: '800', align: 'right' });
  });
  text(ctx, 'Tab closes · regrowing crops (↻) keep fruiting after the first pick · rich soil gives double harvests', BOX.x + BOX.w / 2, BOX.y + BOX.h - 10, { size: 12, align: 'center', color: shade(INK, 0.35) });
}

// ---- Market ----

export function drawMarket(ctx, game, view) {
  const held = CROPS.filter((c) => (game.harvest[c.id] ?? 0) > 0);
  frame(ctx, 'Ferrow Village Market', `${held.length} crops in basket · ${UPGRADES.filter((u) => game.upgrades[u.id]).length}/${UPGRADES.length} upgrades`);
  const y0 = BOX.y + 58;
  // price board
  const season = SEASONS[game.season].id;
  const all = [...held, ...CROPS.filter((c) => !held.includes(c) && c.seasons.includes(season))];
  const top = view.boardTop = Math.min(view.boardTop ?? 0, Math.max(0, all.length - 11));
  const board = all.slice(top, top + 11);
  text(ctx, 'Price board', BOX.x + 16, y0 + 8, { size: 17, font: SERIF, weight: '700' });
  for (const [label, cx] of [['price', 190], ['trend', 238]]) text(ctx, label, BOX.x + cx, y0 + 8, { size: 10.5, align: 'center', color: shade(INK, 0.4), weight: '800' });
  board.forEach((c, i) => {
    const y = y0 + 18 + i * 45;
    const n = game.harvest[c.id] ?? 0;
    ctx.fillStyle = i % 2 ? 'rgba(232,216,182,0.55)' : 'rgba(255,250,236,0.8)'; roundRect(ctx, BOX.x + 10, y, 330, 41, 6); ctx.fill();
    drawProduce(ctx, c, BOX.x + 30, y + 20, 26);
    text(ctx, c.name, BOX.x + 50, y + 18, { size: 12.5, weight: '800' });
    text(ctx, n ? `x${n}` : '—', BOX.x + 50, y + 34, { size: 11.5, color: n ? SAGE : shade(INK, 0.5), weight: '800' });
    coin(ctx, BOX.x + 174, y + 20, 6);
    text(ctx, String(game.prices[c.id]), BOX.x + 183, y + 25, { size: 15, weight: '800' });
    spark(ctx, [...(game.priceHistory[c.id] ?? []), game.prices[c.id]], BOX.x + 218, y + 8, 40, 24); // ends on today's live price
    if (n) {
      ctx.fillStyle = SAGE; roundRect(ctx, BOX.x + 278, y + 9, 56, 24, 6); ctx.fill();
      text(ctx, 'Sell all', BOX.x + 306, y + 25, { size: 12, align: 'center', color: '#fff', weight: '800' });
      view.hits.push({ x: BOX.x + 278, y: y + 9, w: 56, h: 24, action: { type: 'sell', id: c.id } });
    }
  });
  const below = all.length - top - board.length;
  if (top || below) text(ctx, `${top ? `▴ ${top} above · ` : ''}${below ? `${below} more below ▾ · ` : ''}scroll`, BOX.x + 175, y0 + 18 + board.length * 45 + 16, { size: 11.5, align: 'center', color: shade(INK, 0.4), weight: '800' });
  // seed stall
  const sx = BOX.x + 356;
  text(ctx, 'Seed stall', sx, y0 + 8, { size: 17, font: SERIF, weight: '700' });
  const stall = CROPS.filter((c) => c.seasons.includes(season)).slice(0, 10);
  stall.forEach((c, i) => {
    const y = y0 + 18 + i * 48;
    ctx.fillStyle = i % 2 ? 'rgba(232,216,182,0.55)' : 'rgba(255,250,236,0.8)'; roundRect(ctx, sx - 4, y, 270, 44, 6); ctx.fill();
    drawProduce(ctx, c, sx + 16, y + 22, 24);
    text(ctx, c.name, sx + 34, y + 19, { size: 12.5, weight: '800' });
    text(ctx, `${c.days}d${c.regrow ? ` ↻${c.regrow}` : ''} · own ${game.seeds[c.id] ?? 0}`, sx + 34, y + 35, { size: 11, color: shade(INK, 0.35) });
    const price = seedPrice(game, c.id);
    for (const [k, qty] of [[0, 1], [1, 5]]) {
      const bx = sx + 156 + k * 54;
      const ok = game.coins >= price * qty;
      ctx.fillStyle = ok ? TERRACOTTA : '#cbb894'; roundRect(ctx, bx, y + 8, 50, 28, 6); ctx.fill();
      text(ctx, `+${qty}`, bx + 25, y + 20, { size: 11, align: 'center', color: '#fff', weight: '800' });
      text(ctx, `${price * qty}c`, bx + 25, y + 32, { size: 10.5, align: 'center', color: '#fff4e0', weight: '700' });
      view.hits.push({ x: bx, y: y + 8, w: 50, h: 28, action: { type: 'buy', id: c.id, qty } });
    }
  });
  // upgrade bench
  const ux = BOX.x + 642;
  text(ctx, 'Upgrade bench', ux, y0 + 8, { size: 17, font: SERIF, weight: '700' });
  UPGRADES.forEach((u, i) => {
    const y = y0 + 18 + i * 60;
    const owned = !!game.upgrades[u.id];
    const ok = canBuyUpgrade(game, u);
    const locked = u.needs && !game.upgrades[u.needs];
    card(ctx, ux, y, 306, 54, owned ? '#dfe8cc' : locked ? PAPER_DARK : '#fff8e8', 8);
    if (i > 0 && u.needs) { ctx.strokeStyle = 'rgba(58,42,31,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ux - 6, y + 27); ctx.lineTo(ux - 12, y + 27); ctx.lineTo(ux - 12, y - 20); ctx.stroke(); }
    upgradeIcon(ctx, u.id, ux + 26, y + 27);
    text(ctx, u.name, ux + 50, y + 20, { size: 13.5, weight: '800' });
    text(ctx, u.desc, ux + 50, y + 38, { size: 11, color: shade(INK, 0.3) });
    text(ctx, `Tier ${u.tier}${u.needs ? ` · after ${UPGRADES.find((x) => x.id === u.needs).name}` : ''}`, ux + 50, y + 50, { size: 9.5, color: shade(INK, 0.5), weight: '700' });
    if (owned) text(ctx, '✓ Built', ux + 296, y + 20, { size: 12.5, align: 'right', color: SAGE, weight: '800' });
    else {
      coin(ctx, ux + 250, y + 16, 5.5);
      text(ctx, String(u.cost), ux + 296, y + 21, { size: 13, align: 'right', weight: '800', color: ok ? INK : shade(INK, 0.45) });
      if (ok) view.hits.push({ x: ux, y, w: 306, h: 54, action: { type: 'upgrade', id: u.id } });
    }
  });
  const last = game.lastSummary;
  const ledger = last ? `Yesterday: ${last.weather}, ${last.grew} crops grew, ${last.ripened} ripened, earned ${last.earned}c` : 'First day of the allotment';
  text(ctx, `${ledger}  ·  M closes`, BOX.x + BOX.w / 2, BOX.y + BOX.h - 10, { size: 12, align: 'center', color: shade(INK, 0.35) });
}

function spark(ctx, hist, x, y, w, h) {
  if (!hist || hist.length < 2) return;
  const lo = Math.min(...hist), hi = Math.max(...hist), span = Math.max(1, hi - lo);
  const up = hist[hist.length - 1] >= hist[Math.max(0, hist.length - 4)]; // against three days ago
  ctx.strokeStyle = up ? SAGE : TERRACOTTA; ctx.lineWidth = 2;
  ctx.beginPath();
  hist.forEach((v, i) => { const px = x + (i / (hist.length - 1)) * w, py = y + h - ((v - lo) / span) * h; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
  ctx.stroke();
  text(ctx, up ? '▲' : '▼', x + w + 4, y + h / 2 + 5, { size: 11, color: up ? SAGE : TERRACOTTA });
}

function upgradeIcon(ctx, id, x, y) {
  ctx.fillStyle = '#efe2c4'; ellipse(ctx, x, y, 19, 19); ctx.fill();
  if (id.startsWith('can')) toolIcon(ctx, 'can', x - 2, y, 1);
  else if (id === 'sprinkler') { drop(ctx, x - 6, y + 2, 4); drop(ctx, x + 6, y - 2, 4); drop(ctx, x, y + 8, 3.5); }
  else if (id === 'bed6') { ctx.fillStyle = '#9a6a3e'; ctx.fillRect(x - 13, y - 6, 26, 14); ctx.fillStyle = '#6e4a2c'; ctx.fillRect(x - 10, y - 4, 20, 8); }
  else if (id === 'compost2') toolIcon(ctx, 'compost', x, y, 0.9);
  else if (id === 'coldframe') { ctx.strokeStyle = '#7fb7d0'; ctx.lineWidth = 2.5; ctx.strokeRect(x - 12, y - 8, 24, 16); ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8); ctx.stroke(); }
  else if (id === 'cart') { ctx.fillStyle = TERRACOTTA; ctx.fillRect(x - 12, y - 10, 24, 7); ctx.fillStyle = '#9a6a3e'; ctx.fillRect(x - 10, y - 2, 20, 9); }
}

// ---- night ledger ----

export function drawNightLedger(ctx, game, view) {
  const s = game.lastSummary;
  if (!s) return;
  ctx.fillStyle = `rgba(22,26,52,${0.55 * view.nightFade})`; ctx.fillRect(0, 0, 1000, 800);
  ctx.globalAlpha = view.nightFade;
  const x = 260, y = 170, w = 480, h = s.seasonTurn ? 380 : 330;
  card(ctx, x, y, w, h, PAPER, 16);
  text(ctx, `${s.season} ${s.day} draws to a close`, x + w / 2, y + 42, { size: 24, font: SERIF, weight: '700', align: 'center' });
  const rows = [
    ['Crops that grew overnight', s.grew, SAGE],
    ['Ripened, ready to pick', s.ripened, GOLD],
    ['Thirsty (no growth)', s.thirsty, TERRACOTTA],
    ['Withered from drought', s.withered, '#8d6b3e'],
    ['Nipped by frost', s.frost, '#5a8ab0'],
    ['Coins earned today', `${s.earned}c`, INK],
  ];
  rows.forEach(([label, v, col], i) => {
    const ry = y + 78 + i * 30;
    text(ctx, label, x + 40, ry, { size: 15 });
    text(ctx, String(v), x + w - 40, ry, { size: 16, weight: '800', align: 'right', color: col });
  });
  let ny = y + 78 + rows.length * 30 + 6;
  if (s.seasonTurn) {
    const goal = s.seasonTurn.met ? 'goal met: +500c' : 'goal missed';
    text(ctx, `${s.seasonTurn.name} begins · ${s.seasonTurn.died} crops died back · ${goal}`, x + w / 2, ny, { size: 14, align: 'center', color: PLUM, weight: '800' });
    ny += 30;
  }
  weatherIcon(ctx, game.weather.today, x + 60, ny + 10, 1);
  text(ctx, `Tomorrow: ${WEATHER[game.weather.today].name}${s.festival ? ` · ${s.festival.name}!` : ''}${s.prize ? ` Your pumpkin won ${s.prize}c` : ''}`, x + 84, ny + 16, { size: 15, weight: '700' });
  text(ctx, 'Space or click to wake up', x + w / 2, y + h - 18, { size: 13, align: 'center', color: shade(INK, 0.4) });
  ctx.globalAlpha = 1;
}

// ---- title and help ----

export function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(30,20,10,0.5)'; ctx.fillRect(0, 0, 1000, 800);
  const x = 170, y = 120, w = 660, h = 520;
  card(ctx, x, y, w, h, PAPER, 18);
  text(ctx, 'Bramblewick Allotment', x + w / 2, y + 58, { size: 38, font: SERIF, weight: '700', align: 'center', color: PLUM });
  text(ctx, 'Grow a year of crops, keep the soil wet and rich, and feed the village.', x + w / 2, y + 88, { size: 15, align: 'center' });
  const lines = [
    ['Click a plot', 'use the tool in hand (ripe crops are picked by any tool)'],
    ['WASD / arrows', 'walk · Space uses the tool on the plot under the cursor'],
    ['1 - 5', TOOLS.map((tl) => tl.name).join(' · ')],
    ['Q / R', 'change the seed in your pouch (or click a packet)'],
    ['Well', 'click it to refill the can'],
    ['Tab', 'Seed Almanac: every crop, its seasons, days and value'],
    ['M', 'Market: sell, buy seeds and upgrades, fill orders'],
    ['Z / Enter', 'sleep: end the day, crops grow if their soil held water'],
  ];
  lines.forEach(([k, v], i) => {
    const ly = y + 136 + i * 40;
    ctx.fillStyle = '#ead9b4'; roundRect(ctx, x + 40, ly - 20, 140, 28, 7); ctx.fill();
    text(ctx, k, x + 110, ly, { size: 14, weight: '800', align: 'center' });
    text(ctx, v, x + 200, ly, { size: 14 });
  });
  text(ctx, `Festivals: ${FESTIVALS.map((f) => f.name).join(' · ')}`, x + w / 2, y + h - 44, { size: 13, align: 'center', color: PLUM, weight: '700' });
  text(ctx, 'Click or press any key to start · H shows this card again', x + w / 2, y + h - 18, { size: 13, align: 'center', color: shade(INK, 0.4) });
}
