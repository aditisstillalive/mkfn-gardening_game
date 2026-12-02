// The village market: prices that sag when you flood a crop and recover overnight, patron orders with
// deadlines, the seed stall and the upgrade bench. Every function changes the game object and says what happened.
import { CROPS, CROP_BY_ID } from '../data/crops.js';
import { PATRONS, UPGRADES, SEASON_GOALS } from '../data/progression.js';
import { SEASONS, festivalOn } from '../data/seasons.js';
import { rand, randInt, pick } from '../core/rng.js';
import { absDay } from './game-state.js';

export function initPrices(game) {
  for (const c of CROPS) {
    game.sold[c.id] = 0;
    (game.demand ??= {})[c.id] = 1;
    game.priceHistory[c.id] = [];
  }
  updatePrices(game);
  for (const c of CROPS) game.priceHistory[c.id] = Array.from({ length: 8 }, (_, i) => Math.round(game.prices[c.id] * (0.9 + 0.2 * Math.abs(Math.sin(i * 1.7 + c.days)))));
}

/** Today's sell price per crop: base price, out-of-season premium, glut from recent sales, festival and cart. */
export function updatePrices(game) {
  const season = SEASONS[game.season].id;
  const fest = festivalOn(season, game.day);
  for (const c of CROPS) {
    let p = c.price * (c.seasons.includes(season) ? 1 : 1.25);
    p *= (1 - Math.min(0.45, game.sold[c.id] * 0.035)) * (game.demand?.[c.id] ?? 1);
    if (fest?.effect === 'prices') p *= c.form === 'bloom' && season === 'winter' ? 2 : 1.5;
    if (game.upgrades.cart) p *= 1.15;
    game.prices[c.id] = Math.max(1, Math.round(p));
  }
}

/** Overnight: gluts ease, village demand drifts, prices are re-read and each crop's price joins its trend line. */
export function marketNight(game) {
  const dm = (game.demand ??= {});
  for (const c of CROPS) {
    game.sold[c.id] *= 0.7;
    const d = dm[c.id] ?? 1;
    dm[c.id] = Math.min(1.3, Math.max(0.75, d + (1 - d) * 0.2 + (rand(game.rng) - 0.5) * 0.14));
  }
  updatePrices(game);
  for (const c of CROPS) {
    const h = game.priceHistory[c.id];
    h.push(game.prices[c.id]);
    if (h.length > 12) h.shift();
  }
}

export function sellCrop(game, id, qty = 1) {
  const have = game.harvest[id] ?? 0;
  const n = Math.min(have, qty);
  if (n <= 0) return null;
  let total = 0;
  for (let i = 0; i < n; i++) {
    total += game.prices[id];
    game.sold[id] += 1;
    updatePrices(game);
  }
  game.harvest[id] = have - n;
  earn(game, total);
  return { n, total };
}

export function earn(game, coins) {
  game.coins += coins;
  game.goal.earned += coins;
  game.ledgerToday = (game.ledgerToday ?? 0) + coins;
}

export function seedPrice(game, id) {
  const fest = festivalOn(SEASONS[game.season].id, game.day);
  return Math.round(CROP_BY_ID[id].seed * (fest?.effect === 'seeds' ? 0.5 : 1));
}

export function buySeeds(game, id, qty = 1) {
  const cost = seedPrice(game, id) * qty;
  if (game.coins < cost) return null;
  game.coins -= cost;
  game.seeds[id] = (game.seeds[id] ?? 0) + qty;
  return { qty, cost };
}

export function canBuyUpgrade(game, u) {
  return !game.upgrades[u.id] && (!u.needs || game.upgrades[u.needs]) && game.coins >= u.cost;
}

export function buyUpgrade(game, id) {
  const u = UPGRADES.find((x) => x.id === id);
  if (!u || !canBuyUpgrade(game, u)) return false;
  game.coins -= u.cost;
  game.upgrades[id] = true;
  if (id === 'can2') game.can.cap = 20;
  if (id === 'can3') game.can.cap = 36;
  if (id === 'bed6') game.beds[5].locked = false;
  game.can.water = game.can.cap;
  return true;
}

// ---- orders ----

export function orderSlots(game) {
  return game.upgrades.cart ? 4 : 3;
}

/** Fill empty order slots with requests for crops that can be grown now, due a little after they could ripen. */
export function refreshOrders(game) {
  const season = SEASONS[game.season].id;
  const growable = CROPS.filter((c) => c.seasons.includes(season) && c.days <= 28 - game.day + 6);
  while (game.orders.length < orderSlots(game) && growable.length) {
    const fresh = growable.filter((c) => !game.orders.some((o) => o.crop === c.id)); // patrons ask for different crops
    const crop = pick(game.rng, fresh.length ? fresh : growable);
    const qty = randInt(game.rng, 2, crop.price > 100 ? 3 : 8);
    const due = absDay(game) + crop.days + randInt(game.rng, 3, 8);
    game.orders.push({ id: `${absDay(game)}-${crop.id}-${game.orders.length}`, patron: pick(game.rng, PATRONS).id, crop: crop.id, qty, reward: Math.round(crop.price * qty * 1.6 / 5) * 5, due });
  }
}

export function canDeliver(game, order) {
  return (game.harvest[order.crop] ?? 0) >= order.qty;
}

export function deliverOrder(game, orderId) {
  const i = game.orders.findIndex((o) => o.id === orderId);
  if (i < 0 || !canDeliver(game, game.orders[i])) return null;
  const o = game.orders[i];
  game.harvest[o.crop] -= o.qty;
  earn(game, o.reward);
  game.orders.splice(i, 1);
  game.stats.orders = (game.stats.orders ?? 0) + 1;
  return o;
}

/** Overnight: lapsed orders leave, new patrons arrive. Returns the number that lapsed. */
export function ordersNight(game) {
  const before = game.orders.length;
  game.orders = game.orders.filter((o) => o.due >= absDay(game));
  const lapsed = before - game.orders.length;
  refreshOrders(game);
  return lapsed;
}

export function seasonGoal(game) {
  return SEASON_GOALS[SEASONS[game.season].id];
}
