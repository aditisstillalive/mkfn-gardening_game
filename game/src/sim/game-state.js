// The whole game as one plain, saveable object: date and clock, beds and plots, satchel, can, coins, market,
// orders, weather. createGame builds a fresh allotment; every other sim module changes this object.
import { makeRng } from '../core/rng.js';
import { BEDS, BED_COLS, BED_ROWS, PLOT } from '../data/garden-layout.js';
import { START_KIT } from '../data/progression.js';
import { SEASONS } from '../data/seasons.js';
import { rollForecast } from './weather.js';
import { refreshOrders, initPrices } from './market.js';

export const DAY_START = 6 * 60; // the clock, in minutes after midnight
export const DAY_END = 26 * 60; // 2 am: the gardener drops asleep wherever they stand

export function createGame(seed = 1) {
  const game = {
    seed,
    rng: makeRng(seed),
    year: 1,
    season: 0,
    day: 1,
    clock: DAY_START,
    coins: START_KIT.coins,
    energy: 100,
    beds: BEDS.map((b, bi) => ({ index: bi, x: b.x, y: b.y, locked: !!b.lockedBy, plots: makePlots(bi, b) })),
    seeds: { ...START_KIT.seeds },
    harvest: {},
    can: { water: 12, cap: 12 },
    compost: 2,
    tool: 'can',
    seedSel: 'radish',
    upgrades: {},
    prices: {},
    priceHistory: {},
    sold: {},
    orders: [],
    weather: { today: 'sun', forecast: [] },
    goal: { earned: 0, delivered: 0 },
    stats: { harvested: 0, planted: 0, watered: 0, days: 0 },
    ledger: [],
    lastSummary: null,
    player: { x: 500, y: 330, dir: 'down', pose: 'idle', poseT: 0, tx: null, ty: null },
    fx: [],
  };
  game.weather.forecast = rollForecast(game, 5);
  game.weather.today = game.weather.forecast.shift();
  initPrices(game);
  refreshOrders(game);
  return game;
}

function makePlots(bi, bed) {
  const plots = [];
  for (let r = 0; r < BED_ROWS; r++) {
    for (let c = 0; c < BED_COLS; c++) {
      plots.push({ bed: bi, c, r, x: bed.x + c * PLOT, y: bed.y + r * PLOT, tilled: false, moisture: 0.3, fertility: 0.7, crop: null, wateredToday: false });
    }
  }
  return plots;
}

export const seasonOf = (game) => SEASONS[game.season];
export const allPlots = (game) => game.beds.filter((b) => !b.locked).flatMap((b) => b.plots);

/** Day number counted from the first of spring, year one: used for order deadlines. */
export const absDay = (game) => ((game.year - 1) * 4 + game.season) * 28 + game.day;

export function clockText(minutes) {
  const m = Math.floor(minutes) % (24 * 60);
  const h = Math.floor(m / 60);
  const mm = String(Math.floor(m % 60 / 10) * 10).padStart(2, '0');
  return `${((h + 11) % 12) + 1}:${mm} ${h < 12 ? 'am' : 'pm'}`;
}
