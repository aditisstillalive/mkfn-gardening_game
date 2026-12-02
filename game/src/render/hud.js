// The heads-up display: the right-hand almanac panel (season calendar, seed satchel, harvest basket, orders
// and the season goal, coins and energy), the date-and-forecast chip, the tool hotbar and floating pops.
// Every clickable thing registers a hit box in view.hits so the controls can answer the mouse.
import { CROPS, CROP_BY_ID } from '../data/crops.js';
import { SEASONS, WEATHER, WEEKDAYS, DAYS_PER_SEASON, festivalOn } from '../data/seasons.js';
import { PATRONS, TOOLS } from '../data/progression.js';
import { absDay, clockText } from '../sim/game-state.js';
import { canDeliver, seasonGoal } from '../sim/market.js';
import { drawProduce } from './produce-art.js';
import { coin, seedPacket, toolIcon, weatherIcon, drop } from './icons.js';
import { card, roundRect, text, shade, ellipse, INK, PAPER, PAPER_DARK, TERRACOTTA, SAGE, WATER, SERIF, GOLD, PLUM, FONT } from './palette.js';

const PX = 1000, PW = 280;

export function drawHud(ctx, game, view, t) {
  view.hits = [];
  panelBackdrop(ctx);
  calendarCard(ctx, game, 1010, 8);
  satchelCard(ctx, game, view, 1010, 230);
  basketCard(ctx, game, 1010, 380);
  ordersCard(ctx, game, view, 1010, 500);
  statusCard(ctx, game, 1010, 718);
  dateChip(ctx, game, 12, 10);
  hotbar(ctx, game, view);
  pops(ctx, game, t);
  toasts(ctx, view);
}

function panelBackdrop(ctx) {
  ctx.fillStyle = '#5a3c26'; ctx.fillRect(PX, 0, PW, 800);
  ctx.strokeStyle = 'rgba(30,18,8,0.35)'; ctx.lineWidth = 2;
  for (let y = 20; y < 800; y += 40) { ctx.beginPath(); ctx.moveTo(PX, y); ctx.lineTo(PX + PW, y + 6); ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(PX, 0, 5, 800);
}

function heading(ctx, str, x, y, right = null) {
  text(ctx, str, x, y, { size: 15, font: SERIF, weight: '700' });
  if (right) text(ctx, right, x + 240, y - 1, { size: 11, align: 'right', color: shade(INK, 0.3), weight: '700' });
}

// ---- calendar ----

function calendarCard(ctx, game, x, y) {
  const season = SEASONS[game.season];
  card(ctx, x, y, 260, 214);
  ctx.fillStyle = season.color; roundRect(ctx, x, y, 260, 40, 10); ctx.fill(); ctx.fillRect(x, y + 28, 260, 12);
  text(ctx, season.name, x + 12, y + 29, { size: 22, font: SERIF, weight: '700', color: '#fffaf0' });
  text(ctx, `${WEEKDAYS[(game.day - 1) % 7]} ${game.day} · Year ${game.year}`, x + 248, y + 26, { size: 13, align: 'right', color: '#fffaf0', weight: '700' });
  const gx = x + 9, gy = y + 48, cw = 34.5, ch = 30;
  const due = new Map(game.orders.map((o) => [o.due - (absDay(game) - game.day), o]));
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const cx = gx + ((d - 1) % 7) * cw, cy = gy + Math.floor((d - 1) / 7) * ch;
    const past = d < game.day, today = d === game.day;
    ctx.fillStyle = today ? '#fff4d6' : past ? PAPER_DARK : '#fbf5e6';
    roundRect(ctx, cx, cy, cw - 3, ch - 3, 4); ctx.fill();
    if (today) { ctx.strokeStyle = TERRACOTTA; ctx.lineWidth = 2.5; ctx.stroke(); }
    text(ctx, String(d), cx + 3, cy + 11, { size: 10, color: past ? 'rgba(58,42,31,0.45)' : INK, weight: '700' });
    if (past) { ctx.strokeStyle = 'rgba(58,42,31,0.3)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx + 4, cy + ch - 7); ctx.lineTo(cx + cw - 8, cy + 4); ctx.stroke(); }
    const ahead = d - game.day;
    if (ahead >= 0 && ahead <= 4) { // clipped so a wide icon (storm, frost) stays inside its day cell
      ctx.save(); roundRect(ctx, cx, cy, cw - 3, ch - 3, 4); ctx.clip();
      weatherIcon(ctx, ahead === 0 ? game.weather.today : game.weather.forecast[ahead - 1], cx + 19, cy + 17, 0.44);
      ctx.restore();
    }
    const fest = festivalOn(season.id, d);
    if (fest) { ctx.fillStyle = PLUM; star(ctx, cx + cw - 9, cy + 8, 5); }
    const o = due.get(d);
    if (o && ahead >= 0) drawProduce(ctx, CROP_BY_ID[o.crop], cx + 9, cy + 20, 10);
  }
  // the year ribbon: four seasons, a marker for today
  const ry = y + 176;
  SEASONS.forEach((s, i) => {
    ctx.fillStyle = i === game.season ? s.color : shade(s.color, 0.45);
    roundRect(ctx, x + 10 + i * 61, ry, 58, 12, 4); ctx.fill();
    text(ctx, s.name, x + 39 + i * 61, ry + 26, { size: 10, align: 'center', color: i === game.season ? INK : 'rgba(58,42,31,0.55)', weight: '700' });
  });
  const mx = x + 10 + game.season * 61 + (game.day - 1) / (DAYS_PER_SEASON - 1) * 56;
  ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(mx - 5, ry - 6); ctx.lineTo(mx + 5, ry - 6); ctx.lineTo(mx, ry + 2); ctx.fill();
}

function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}

// ---- satchel and basket ----

function satchelCard(ctx, game, view, x, y) {
  const owned = CROPS.filter((c) => (game.seeds[c.id] ?? 0) > 0);
  const total = owned.reduce((s, c) => s + game.seeds[c.id], 0);
  card(ctx, x, y, 260, 142);
  heading(ctx, 'Seeds', x + 10, y + 20, `${owned.length} kinds · ${total} seeds`);
  const season = SEASONS[game.season].id;
  owned.slice(0, 12).forEach((c, i) => {
    const px = x + 9 + (i % 6) * 41, py = y + 28 + Math.floor(i / 6) * 56;
    const sel = game.seedSel === c.id;
    if (sel) { ctx.fillStyle = 'rgba(196,98,58,0.25)'; roundRect(ctx, px - 3, py - 3, 40, 54, 6); ctx.fill(); ctx.strokeStyle = TERRACOTTA; ctx.lineWidth = 2; ctx.stroke(); }
    seedPacket(ctx, c, px + 1, py, 34, 42);
    if (!c.seasons.includes(season)) { ctx.fillStyle = 'rgba(246,236,214,0.6)'; ctx.fillRect(px + 1, py, 34, 42); }
    badge(ctx, px + 32, py + 42, String(game.seeds[c.id]));
    view.hits.push({ x: px, y: py, w: 36, h: 48, action: { type: 'seed', id: c.id } });
  });
}

function basketCard(ctx, game, x, y) {
  const have = CROPS.filter((c) => (game.harvest[c.id] ?? 0) > 0);
  const total = have.reduce((s, c) => s + game.harvest[c.id], 0);
  const worth = have.reduce((s, c) => s + game.harvest[c.id] * game.prices[c.id], 0);
  card(ctx, x, y, 260, 112);
  heading(ctx, 'Harvest', x + 10, y + 20, `${total} items · worth ${worth}c`);
  if (!have.length) text(ctx, 'Ripe crops sparkle: click them to pick', x + 12, y + 60, { size: 12, color: 'rgba(58,42,31,0.6)' });
  have.slice(0, 12).forEach((c, i) => {
    const px = x + 12 + (i % 6) * 41, py = y + 30 + Math.floor(i / 6) * 40;
    ctx.fillStyle = '#efe2c4'; roundRect(ctx, px, py, 36, 34, 6); ctx.fill();
    drawProduce(ctx, c, px + 18, py + 16, 24);
    badge(ctx, px + 34, py + 33, String(game.harvest[c.id]));
  });
}

/** Width of a string in the HUD font: measured with the same font stack that text() draws with. */
const measure = (ctx, str, style) => { ctx.font = `${style} ${FONT}`; return ctx.measureText(str).width; };

function badge(ctx, x, y, str) {
  const w = Math.max(16, measure(ctx, str, '800 11px') + 8);
  ctx.fillStyle = INK; roundRect(ctx, x - w + 4, y - 12, w, 15, 7); ctx.fill();
  text(ctx, str, x - w / 2 + 4, y - 1, { size: 11, color: '#fff6e0', align: 'center', weight: '800' });
}

// ---- orders and season goal ----

function ordersCard(ctx, game, view, x, y) {
  const goal = seasonGoal(game);
  card(ctx, x, y, 260, 210);
  heading(ctx, 'Goal', x + 10, y + 20, goal.title);
  bar(ctx, x + 10, y + 30, 240, `Earn ${goal.coins}c`, game.goal.earned / goal.coins, GOLD, `${game.goal.earned}`);
  const crop = CROP_BY_ID[goal.crop];
  bar(ctx, x + 10, y + 56, 240, `${goal.qty} ${crop.name}`, game.goal.delivered / goal.qty, SAGE, `${Math.min(game.goal.delivered, goal.qty)}/${goal.qty}`);
  ctx.strokeStyle = 'rgba(58,42,31,0.2)'; ctx.beginPath(); ctx.moveTo(x + 10, y + 84); ctx.lineTo(x + 250, y + 84); ctx.stroke();
  heading(ctx, 'Orders', x + 10, y + 102, `${game.orders.length} open`);
  game.orders.slice(0, 4).forEach((o, i) => {
    const oy = y + 110 + i * 24;
    const c = CROP_BY_ID[o.crop];
    const patron = PATRONS.find((p) => p.id === o.patron);
    const ready = canDeliver(game, o);
    const left = o.due - absDay(game);
    ctx.fillStyle = ready ? 'rgba(111,145,80,0.22)' : 'rgba(255,255,255,0.35)'; roundRect(ctx, x + 8, oy, 244, 22, 5); ctx.fill();
    ctx.fillStyle = patron.color; ellipse(ctx, x + 16, oy + 11, 4, 4); ctx.fill();
    drawProduce(ctx, c, x + 32, oy + 11, 16);
    text(ctx, `${o.qty} ${c.name.length > 10 ? c.name.split(' ').pop() : c.name}`, x + 42, oy + 15, { size: 11 });
    text(ctx, `${Math.min(game.harvest[o.crop] ?? 0, o.qty)}/${o.qty}`, x + 164, oy + 15, { size: 11, align: 'right', color: ready ? SAGE : shade(INK, 0.35), weight: '800' });
    text(ctx, `${left}d`, x + 196, oy + 15, { size: 11, align: 'right', color: left <= 2 ? TERRACOTTA : shade(INK, 0.35), weight: '800' });
    coin(ctx, x + 242 - measure(ctx, String(o.reward), '800 11px'), oy + 11, 4.5);
    text(ctx, String(o.reward), x + 250, oy + 15, { size: 11, align: 'right', weight: '800' });
    if (ready) view.hits.push({ x: x + 8, y: oy, w: 244, h: 22, action: { type: 'deliver', id: o.id } });
  });
}

function bar(ctx, x, y, w, label, frac, col, value) {
  text(ctx, label, x, y + 12, { size: 11.5 });
  text(ctx, value, x + w, y + 12, { size: 11.5, align: 'right', weight: '800' });
  ctx.fillStyle = '#e2d2ae'; roundRect(ctx, x, y + 16, w, 8, 4); ctx.fill();
  ctx.fillStyle = col; roundRect(ctx, x, y + 16, Math.max(8, w * Math.min(1, frac)), 8, 4); ctx.fill();
}

function statusCard(ctx, game, x, y) {
  card(ctx, x, y, 260, 74);
  coin(ctx, x + 22, y + 24, 11);
  text(ctx, `${game.coins}c`, x + 40, y + 32, { size: 24, font: SERIF, weight: '700' });
  text(ctx, `today +${game.ledgerToday ?? 0}c`, x + 250, y + 30, { size: 12, align: 'right', color: SAGE, weight: '800' });
  text(ctx, 'Energy', x + 12, y + 60, { size: 11.5 });
  ctx.fillStyle = '#e2d2ae'; roundRect(ctx, x + 56, y + 51, 60, 10, 5); ctx.fill();
  ctx.fillStyle = game.energy > 30 ? '#7fae4a' : TERRACOTTA; roundRect(ctx, x + 56, y + 51, 60 * game.energy / 100, 10, 5); ctx.fill();
  drop(ctx, x + 130, y + 57, 5);
  text(ctx, `${game.can.water}/${game.can.cap}`, x + 139, y + 61, { size: 12, weight: '800', color: '#2f6f9a' });
  toolIcon(ctx, 'compost', x + 222, y + 55, 0.6);
  text(ctx, String(game.compost), x + 250, y + 61, { size: 12, align: 'right', weight: '800' });
}

// ---- date chip ----

function dateChip(ctx, game, x, y) {
  const season = SEASONS[game.season];
  const wx = WEATHER[game.weather.today];
  card(ctx, x, y, 404, 62, 'rgba(246,236,214,0.95)');
  weatherIcon(ctx, game.weather.today, x + 30, y + 30, 1.25);
  text(ctx, `${season.name} ${game.day}`, x + 58, y + 27, { size: 20, font: SERIF, weight: '700' });
  text(ctx, `${wx.name} · ${clockText(game.clock)}`, x + 58, y + 47, { size: 13, color: shade(INK, 0.25) });
  // day progress
  const f = Math.min(1, (game.clock - 360) / (20 * 60));
  ctx.fillStyle = '#e2d2ae'; roundRect(ctx, x + 58, y + 52, 120, 4, 2); ctx.fill();
  ctx.fillStyle = TERRACOTTA; roundRect(ctx, x + 58, y + 52, 120 * f, 4, 2); ctx.fill();
  text(ctx, 'Forecast', x + 200, y + 15, { size: 10.5, color: shade(INK, 0.35), weight: '800' });
  for (let i = 0; i < 4; i++) {
    const k = game.weather.forecast[i];
    const fx = x + 214 + i * 47;
    ctx.fillStyle = WEATHER[k].frost ? 'rgba(127,183,208,0.35)' : 'rgba(255,255,255,0.5)';
    roundRect(ctx, fx - 18, y + 20, 40, 38, 6); ctx.fill();
    weatherIcon(ctx, k, fx + 2, y + 35, 0.75);
    text(ctx, WEEKDAYS[(game.day + i) % 7], fx + 2, y + 55, { size: 10, align: 'center', weight: '700' });
  }
}

// ---- hotbar ----

function hotbar(ctx, game, view) {
  const n = TOOLS.length;
  const w = n * 62 + 108, x0 = 500 - w / 2, y0 = 726;
  card(ctx, x0, y0, w, 66, 'rgba(246,236,214,0.96)', 14);
  TOOLS.forEach((tool, i) => {
    const x = x0 + 10 + i * 62, sel = game.tool === tool.id;
    ctx.fillStyle = sel ? '#fff4d6' : '#ead9b4';
    roundRect(ctx, x, y0 + (sel ? 5 : 9), 54, 52, 9); ctx.fill();
    if (sel) { ctx.strokeStyle = TERRACOTTA; ctx.lineWidth = 3; ctx.stroke(); }
    toolIcon(ctx, tool.id, x + 27, y0 + 33, 1.05, { level: game.can.water / game.can.cap });
    text(ctx, tool.key, x + 6, y0 + 22, { size: 11, weight: '800', color: shade(INK, 0.3) });
    if (tool.id === 'can') {
      ctx.fillStyle = '#d5c49c'; ctx.fillRect(x + 8, y0 + 52, 38, 4);
      ctx.fillStyle = WATER; ctx.fillRect(x + 8, y0 + 52, 38 * game.can.water / game.can.cap, 4);
    }
    view.hits.push({ x, y: y0 + 5, w: 54, h: 56, action: { type: 'tool', id: tool.id } });
  });
  const sx = x0 + 10 + n * 62 + 4;
  const crop = CROP_BY_ID[game.seedSel];
  seedPacket(ctx, crop, sx + 13, y0 + 6, 34, 38);
  badge(ctx, sx + 47, y0 + 46, String(game.seeds[game.seedSel] ?? 0));
  text(ctx, 'Q', sx, y0 + 30, { size: 11, weight: '800', color: shade(INK, 0.3) });
  text(ctx, 'R', sx + 52, y0 + 30, { size: 11, weight: '800', color: shade(INK, 0.3) });
  text(ctx, crop.name, sx + 30, y0 + 59, { size: 9.5, align: 'center', weight: '800' });
}

// ---- feedback ----

function pops(ctx, game, t) {
  for (const p of game.fx) {
    const age = (t - p.t0) / p.life;
    if (age < 0 || age > 1) continue;
    ctx.globalAlpha = 1 - age * age;
    const y = p.y - age * 34;
    if (p.crop) drawProduce(ctx, CROP_BY_ID[p.crop], p.x - 18, y - 5, 18);
    ctx.font = `800 15px ${FONT}`; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(40,26,14,0.75)'; ctx.textAlign = 'center';
    ctx.strokeText(p.text, p.x + (p.crop ? 8 : 0), y);
    ctx.fillStyle = p.color; ctx.fillText(p.text, p.x + (p.crop ? 8 : 0), y);
    ctx.globalAlpha = 1;
  }
}

function toasts(ctx, view) {
  const live = view.toasts.filter((m) => m.until > view.now);
  live.slice(-3).forEach((m, i) => {
    const w = measure(ctx, m.text, '700 14px') + 30;
    const x = 500 - w / 2, y = 90 + i * 34;
    ctx.globalAlpha = Math.min(1, (m.until - view.now) * 2);
    card(ctx, x, y, w, 26, m.bad ? '#f3d2c2' : PAPER, 13);
    text(ctx, m.text, 500, y + 18, { size: 14, align: 'center', weight: '700' });
    ctx.globalAlpha = 1;
  });
}
