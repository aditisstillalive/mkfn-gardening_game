// Screenshot scenarios (?shot=cover|seasons|almanac|market): each plays a scripted gardener through real days of
// the simulation (tilling, sowing, watering, picking, selling, sleeping) so the shot shows a garden the game itself
// grew. `after` chains plans: the autumn shot is the cover's own allotment, played on through the season's turn.
import { createGame } from '../sim/game-state.js';
import { till, sow, water, harvest, refillCan, compost } from '../sim/garden-actions.js';
import { endDay } from '../sim/day-cycle.js';
import { sellCrop, initPrices, refreshOrders, buyUpgrade, updatePrices } from '../sim/market.js';
import { rollForecast } from '../sim/weather.js';
import { CROPS } from '../data/crops.js';
import { SEASONS } from '../data/seasons.js';
import { PLOT } from '../data/garden-layout.js';

// A planting row: [bed, first plot, last plot, crop, age in days on the shot day, pick when ripe?]
// An age past the shot day never sows: such a row only tends (picks) what is already growing there.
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
      [4, 0, 3, 'dahlia', 11, false], [4, 4, 7, 'courgette', 1, false], [4, 8, 11, 'potato', 10, false],
      [5, 0, 3, 'corn', 4, false], [5, 4, 7, 'sunflower', 0, false],
    ],
    dry: [[3, 4], [3, 5], [4, 0], [2, 9], [0, 8], [1, 9], [5, 1]],
    laterBeds: [3, 5],
    player: { x: 338, y: 482, dir: 'right', pose: 'pour', aim: [4, 5] },
  },
  seasons: {
    after: 'cover', season: 2, day: 19, clock: 15 * 60 + 40, weather: 'storm', forecast: ['rain', 'frost', 'frost', 'cloud'],
    upgrades: ['sprinkler'], coins: 2380, keep: 4,
    rows: [
      [0, 0, 3, 'pumpkin', 17, false], [0, 4, 7, 'pumpkin', 10, false], [0, 8, 11, 'squash', 13, true],
      [1, 8, 11, 'kale', 11, true], [2, 0, 3, 'cabbage', 8, false], [2, 4, 7, 'beet', 6, false], [2, 8, 11, 'eggplant', 99, true],
      [3, 0, 3, 'radish', 2, false], [3, 4, 7, 'carrot', 5, false], [3, 8, 11, 'chard', 99, true], [4, 0, 3, 'dahlia', 99, true], [4, 4, 7, 'lettuce', 3, false],
      [5, 0, 3, 'pumpkin', 5, false], [5, 8, 11, 'cabbage', 0, false],
    ],
    player: { x: 340, y: 236, dir: 'left', pose: 'pick' }, tool: 'basket',
    toast: 'Storm: every bed soaked · summer crops died back with the season',
  },
  almanac: {
    season: 0, day: 12, clock: 8 * 60 + 30, weather: 'cloud', forecast: ['rain', 'sun', 'sun', 'cloud'], upgrades: [], coins: 640,
    rows: [
      [0, 0, 3, 'strawberry', 10, false], [0, 4, 7, 'pea', 9, true], [0, 8, 11, 'tulip', 6, false],
      [1, 0, 3, 'lettuce', 5, false], [1, 4, 7, 'radish', 3, false], [1, 8, 11, 'garlic', 8, false],
      [2, 0, 3, 'carrot', 7, false], [2, 4, 7, 'potato', 5, false], [2, 8, 11, 'beet', 1, false],
      [3, 0, 5, 'chard', 4, false], [3, 6, 11, 'strawberry', 2, false], [4, 0, 11, 'radish', 1, false],
    ],
    player: { x: 340, y: 330, dir: 'down', pose: 'idle' }, overlay: 'almanac',
  },
  market: {
    season: 1, day: 20, clock: 17 * 60 + 10, weather: 'sun', forecast: ['storm', 'cloud', 'rain', 'heat'],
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
  const first = plan.after ? PLANS[plan.after] : plan;
  openSeason(game, first);
  playUntil(game, first, first.day);
  if (plan.after) { // finish the earlier season's days, let it turn, then garden the new one
    while (game.season === first.season) { playDay(game, first, game.day); endDay(game); }
    for (const u of plan.upgrades) grant(game, u);
    playUntil(game, plan, plan.day);
  }
  playDay(game, plan, plan.day, true);
  if (plan.harvestAll) for (const b of game.beds) for (const p of b.plots) harvest(game, p);
  return pose(game, plan);
}

function openSeason(game, plan) {
  game.season = plan.season;
  game.day = 1;
  game.weather.forecast = rollForecast(game, 5);
  game.weather.today = game.weather.forecast.shift();
  game.orders = [];
  initPrices(game);
  refreshOrders(game);
  for (const u of plan.upgrades) grant(game, u);
  for (const c of CROPS) game.seeds[c.id] = 40;
}

function grant(game, id) {
  game.coins += 5000;
  buyUpgrade(game, id);
  game.coins -= 5000;
}

function playUntil(game, plan, day) {
  while (game.day < day) {
    playDay(game, plan, game.day);
    endDay(game);
  }
}

/** One scripted morning: sow what is due today, pick the rows marked for picking, water every crop. */
function playDay(game, plan, d, shotDay = false) {
  game.energy = 1e6; // the script works a whole allotment in one morning
  for (const [bed, a, b, crop, age] of plan.rows) {
    if (plan.day - age !== d) continue;
    for (let i = a; i <= b; i++) {
      const p = game.beds[bed].plots[i];
      p.crop = null;
      till(game, p);
      if (p.fertility < 0.6) { game.compost = 9; compost(game, p); } // tired soil gets fed before sowing
      sow(game, p, crop);
    }
  }
  for (const [bed, a, b, crop, , pick] of plan.rows) {
    for (let i = a; i <= b; i++) {
      const p = game.beds[bed].plots[i];
      if (pick && !shotDay && p.crop?.id === crop) {
        const r = harvest(game, p);
        const keep = plan.keep ?? 8;
        if (r.ok && game.harvest[r.crop] > keep + 4) sellCrop(game, r.crop, game.harvest[r.crop] - keep);
      }
    }
  }
  for (const bed of game.beds) {
    if (shotDay && (plan.laterBeds ?? []).includes(bed.index)) continue;
    for (const p of bed.plots) if (p.crop && !p.crop.dead) { refillCan(game); water(game, p); }
  }
  if (shotDay) { // the plots the gardener has not reached yet this morning
    for (const [bed, i] of plan.dry ?? []) Object.assign(game.beds[bed].plots[i], { moisture: 0.12, wateredToday: false });
  }
  game.energy = 100;
}

/** Freeze the shot: the satchel, weather, clock and the gardener's pose. */
function pose(game, plan) {
  const season = SEASONS[plan.season].id; // a satchel of mostly this season's seeds, a few saved for the next
  CROPS.forEach((c, i) => { game.seeds[c.id] = c.seasons.includes(season) ? 3 + (i * 7 + plan.day) % 12 : i % 5 ? 0 : 2; });
  game.seedSel = plan.season === 2 ? 'kale' : plan.season === 0 ? 'radish' : 'carrot';
  game.weather.today = plan.weather;
  game.weather.forecast = [...plan.forecast, 'sun'];
  Object.assign(game, { coins: plan.coins, clock: plan.clock, energy: 72, compost: plan.day % 7, tool: plan.tool ?? 'can' });
  game.ledgerToday = Math.round(game.coins * 0.11);
  game.can.water = Math.round(game.can.cap * 0.6);
  updatePrices(game);
  const pl = game.player;
  Object.assign(pl, { x: plan.player.x, y: plan.player.y, dir: plan.player.dir, pose: plan.player.pose, poseT: 0, poseLen: 1e9 });
  let hoverPlot = null;
  if (plan.player.aim) {
    hoverPlot = game.beds[plan.player.aim[0]].plots[plan.player.aim[1]];
    pl.target = { x: hoverPlot.x + PLOT / 2, y: hoverPlot.y + PLOT * 0.6 };
  }
  return { game, overlay: plan.overlay ?? null, hoverPlot, toast: plan.toast ?? null };
}
