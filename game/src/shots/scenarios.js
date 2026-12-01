// Screenshot scenarios (?shot=cover|seasons|almanac|market): each plays a scripted gardener through real days of
// the simulation (tilling, sowing, watering, picking, selling, sleeping) so the shot shows a garden the game
// itself grew. Then it poses the gardener, freezes time and opens the right panel.
import { createGame } from './../sim/game-state.js';
import { till, sow, water, harvest, refillCan } from '../sim/garden-actions.js';
import { endDay } from '../sim/day-cycle.js';
import { sellCrop, initPrices, refreshOrders, buyUpgrade, updatePrices } from '../sim/market.js';
import { rollForecast } from '../sim/weather.js';
import { CROPS } from '../data/crops.js';

// A planting plan row: [bed, first plot, last plot, crop, age in days on the shot day, pick when ripe?]
const PLANS = {
  cover: {
    season: 1, day: 17, clock: 10 * 60 + 20, weather: 'sun', forecast: ['heat', 'rain', 'sun', 'storm'],
    upgrades: ['can2', 'bed6'], coins: 1460,
    rows: [
      [3, 0, 11, 'beet', 16, true], [4, 0, 11, 'basil', 16, true], [5, 0, 11, 'carrot', 16, true], [1, 8, 11, 'courgette', 16, true],
      [0, 0, 3, 'tomato', 16, true], [0, 4, 7, 'pepper', 7, false], [0, 8, 11, 'basil', 3, false],
      [1, 0, 1, 'corn', 9, false], [1, 2, 3, 'sunflower', 12, false], [1, 4, 7, 'melon', 13, false], [1, 8, 11, 'lavender', 5, false],
      [2, 0, 3, 'bean', 14, true], [2, 4, 7, 'cucumber', 6, false], [2, 8, 11, 'eggplant', 9, false],
      [3, 0, 3, 'carrot', 8, false], [3, 4, 7, 'beet', 4, false], [3, 8, 11, 'chard', 2, false],
      [4, 0, 3, 'dahlia', 11, false], [4, 4, 7, 'potato', 10, false], [4, 8, 11, 'courgette', 1, false],
      [5, 0, 3, 'corn', 4, false], [5, 4, 7, 'sunflower', 0, false],
    ],
    dry: [[3, 4], [3, 5], [4, 0], [2, 9], [0, 8], [1, 9], [5, 1]],
    laterBeds: [3, 5],
    player: { x: 338, y: 474, dir: 'right', pose: 'pour', aim: [4, 4] },
    overlay: null, toast: null,
  },
  seasons: {
    season: 2, day: 19, clock: 15 * 60 + 40, weather: 'storm', forecast: ['rain', 'frost', 'frost', 'cloud'],
    upgrades: ['can2', 'bed6', 'sprinkler'], coins: 2380, keep: 4,
    rows: [
      [0, 0, 11, 'radish', 18, true], [1, 0, 11, 'lettuce', 18, true], [3, 0, 11, 'beet', 18, true],
      [0, 0, 3, 'pumpkin', 15, false], [0, 4, 7, 'pumpkin', 9, false], [0, 8, 11, 'squash', 13, true],
      [1, 0, 3, 'kale', 11, true], [1, 4, 7, 'cabbage', 7, false], [1, 8, 11, 'beet', 6, false],
      [2, 0, 3, 'sunflower', 12, false], [2, 4, 7, 'dahlia', 14, true], [2, 8, 11, 'eggplant', 16, true],
      [3, 0, 3, 'carrot', 7, false], [3, 4, 7, 'radish', 2, false], [3, 8, 11, 'lettuce', 3, false],
      [4, 0, 3, 'chard', 9, true], [4, 4, 7, 'pumpkin', 4, false], [4, 8, 11, 'cabbage', 0, false],
    ],
    dead: [[5, 0, 'corn'], [5, 1, 'corn'], [5, 2, 'melon'], [5, 3, 'tomato'], [5, 4, 'bean'], [5, 5, 'basil'], [5, 6, 'cucumber'], [5, 7, 'tomato']],
    player: { x: 180, y: 560, dir: 'right', pose: 'idle' },
    overlay: null, toast: 'Storm: every bed soaked, no watering needed today',
  },
  almanac: {
    season: 0, day: 12, clock: 8 * 60 + 30, weather: 'cloud', forecast: ['rain', 'sun', 'sun', 'cloud'], upgrades: [], coins: 640,
    rows: [
      [0, 0, 3, 'strawberry', 10, false], [0, 4, 7, 'pea', 9, true], [0, 8, 11, 'tulip', 6, false],
      [1, 0, 3, 'lettuce', 5, false], [1, 4, 7, 'radish', 3, false], [1, 8, 11, 'garlic', 8, false],
      [2, 0, 3, 'carrot', 7, false], [2, 4, 7, 'potato', 5, false], [2, 8, 11, 'beet', 1, false],
      [3, 0, 5, 'chard', 4, false], [3, 6, 11, 'strawberry', 2, false], [4, 0, 11, 'radish', 1, false],
    ],
    player: { x: 340, y: 326, dir: 'down', pose: 'idle' }, overlay: 'almanac',
  },
  market: {
    season: 1, day: 20, clock: 17 * 60 + 10, weather: 'sun', forecast: ['sun', 'cloud', 'rain', 'heat'],
    upgrades: ['can2', 'bed6', 'compost2', 'sprinkler'], coins: 2140,
    rows: [
      [0, 0, 3, 'tomato', 16, true], [0, 4, 7, 'pepper', 15, true], [0, 8, 11, 'basil', 12, true],
      [1, 0, 3, 'corn', 12, false], [1, 4, 7, 'melon', 12, false], [1, 8, 11, 'lavender', 14, true],
      [2, 0, 3, 'bean', 15, true], [2, 4, 7, 'cucumber', 12, true], [2, 8, 11, 'eggplant', 14, true],
      [3, 0, 11, 'carrot', 7, false], [4, 0, 11, 'dahlia', 13, true], [5, 0, 11, 'courgette', 12, true],
    ],
    harvestAll: true,
    player: { x: 800, y: 700, dir: 'right', pose: 'idle' }, overlay: 'market',
  },
};

export const SHOT_NAMES = Object.keys(PLANS);

export function buildScenario(name) {
  const plan = PLANS[name] ?? PLANS.cover;
  const game = createGame(7);
  game.season = plan.season;
  game.day = 1;
  game.weather.forecast = rollForecast(game, 5);
  game.weather.today = game.weather.forecast.shift();
  game.orders = [];
  initPrices(game);
  refreshOrders(game);
  for (const u of plan.upgrades) { game.coins += 5000; buyUpgrade(game, u); game.coins -= 5000; }
  for (const c of CROPS) game.seeds[c.id] = 40;

  // Play the days before the shot: sow on schedule, water everything, pick the plots marked for picking.
  for (let d = 1; d < plan.day; d++) {
    playDay(game, plan, d);
    endDay(game);
  }
  playDay(game, plan, plan.day, true);
  if (plan.harvestAll) for (const b of game.beds) for (const p of b.plots) harvest(game, p);
  for (const [bed, i, crop] of plan.dead ?? []) {
    const p = game.beds[bed].plots[i];
    p.tilled = true;
    p.crop = { id: crop, growth: 6, dry: 0, dead: true, harvests: 0 };
  }
  for (const c of CROPS) game.seeds[c.id] = 0;
  Object.assign(game.seeds, { tomato: 6, carrot: 12, beet: 9, basil: 5, corn: 4, sunflower: 7, melon: 3, bean: 8, lavender: 2, cabbage: 6, kale: 10, pumpkin: 4, radish: 14, garlic: 5, pea: 6, dahlia: 3, courgette: 5, chard: 6 });
  game.seedSel = plan.season === 2 ? 'kale' : plan.season === 0 ? 'radish' : 'carrot';
  game.weather.today = plan.weather;
  game.weather.forecast = [...plan.forecast, 'sun'];
  game.coins = plan.coins;
  game.clock = plan.clock;
  game.energy = 72;
  game.ledgerToday = Math.round(game.coins * 0.11);
  game.can.water = Math.round(game.can.cap * 0.6);
  game.compost = 4;
  updatePrices(game);

  const pl = game.player;
  Object.assign(pl, { x: plan.player.x, y: plan.player.y, dir: plan.player.dir, pose: plan.player.pose, poseT: 0, poseLen: 1e9 });
  game.tool = 'can';
  let hoverPlot = null;
  if (plan.player.aim) {
    const p = game.beds[plan.player.aim[0]].plots[plan.player.aim[1]];
    pl.target = { x: p.x + 28, y: p.y + 34 };
    hoverPlot = p;
  }
  return { game, overlay: plan.overlay, hoverPlot, toast: plan.toast ?? null };
}

function playDay(game, plan, d, shotDay = false) {
  refillCan(game);
  for (const [bed, a, b, crop, age, pick] of plan.rows) {
    if (plan.day - age !== d) continue;
    for (let i = a; i <= b; i++) {
      const p = game.beds[bed].plots[i];
      if (p.crop) p.crop = null;
      till(game, p);
      sow(game, p, crop);
    }
    void pick;
  }
  for (const [bed, a, b, crop, , pick] of plan.rows) {
    for (let i = a; i <= b; i++) {
      const p = game.beds[bed].plots[i];
      if (pick && !shotDay && p.crop?.id === crop) {
        const r = harvest(game, p);
        const keep = plan.keep ?? 8;
        if (r.ok && game.harvest[r.crop] > keep + 4) sellCrop(game, r.crop, game.harvest[r.crop] - keep);
      }
      const notYet = shotDay && (plan.laterBeds ?? []).includes(bed);
      if (p.crop && !notYet) { refillCan(game); water(game, p); }
    }
  }
  if (shotDay) { // the plots the gardener has not reached yet this morning
    for (const [bed, i] of plan.dry ?? []) {
      const p = game.beds[bed].plots[i];
      p.moisture = 0.12;
      p.wateredToday = false;
    }
  }
  game.energy = 100;
}
