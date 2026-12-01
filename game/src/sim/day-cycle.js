// The night between two days: crops grow if their soil held enough water, soil dries by the day's weather and
// carries the rest over, frost and storms bite, the season turns, the weather moves on and the market resets.
// endDay returns the ledger card the player sees as the day closes.
import { CROP_BY_ID, stageFor } from '../data/crops.js';
import { SEASONS, WEATHER, DAYS_PER_SEASON, festivalOn } from '../data/seasons.js';
import { rand } from '../core/rng.js';
import { DAY_START, allPlots } from './game-state.js';
import { advanceWeather } from './weather.js';
import { marketNight, ordersNight, earn } from './market.js';
import { SEASON_GOALS } from '../data/progression.js';
import { companionBonus, legumesFeedSoil } from './companions.js';

const WILT_DAYS = 3; // dry nights in a row before a crop withers

export function endDay(game) {
  const wx = WEATHER[game.weather.today];
  const s = { day: game.day, season: SEASONS[game.season].name, weather: wx.name, grew: 0, ripened: 0, thirsty: 0, withered: 0, frost: 0, earned: game.ledgerToday ?? 0, lapsed: 0, seasonTurn: null };

  for (const plot of allPlots(game)) {
    const c = plot.crop;
    if (c && !c.dead) {
      const crop = CROP_BY_ID[c.id];
      c.stageUp = false;
      if (c.growth < crop.days) {
        if (plot.moisture >= crop.water) {
          const before = stageFor(crop, c.growth);
          const basil = companionBonus(game, plot).basil ? 1.25 : 1;
          c.growth = Math.min(crop.days, c.growth + wx.grow * basil * (plot.fertility < 0.25 ? 0.5 : 1));
          c.dry = 0;
          c.stageUp = stageFor(crop, c.growth) > before; // the morning shows it with a little bounce
          s.grew++;
          if (c.growth >= crop.days && before < 4) s.ripened++;
        } else {
          c.dry++;
          s.thirsty++;
          if (c.dry >= WILT_DAYS) {
            c.dead = true;
            s.withered++;
          }
        }
      }
      const sheltered = game.upgrades.coldframe && plot.bed < 2;
      if (wx.frost && !crop.seasons.includes('winter') && !sheltered && c.growth > 0) {
        c.growth = Math.max(0, c.growth - 1);
        s.frost++;
      }
      if (wx.damage && rand(game.rng) < wx.damage) c.growth = Math.max(0, c.growth - 1);
    }
    plot.moisture = Math.max(0, plot.moisture - wx.dry);
    if (!plot.crop && plot.tilled) plot.fertility = Math.min(1, plot.fertility + 0.04); // fallow soil rests
    plot.wateredToday = false;
  }

  legumesFeedSoil(game);

  // The calendar turns; crops out of their season die back when a new season begins.
  game.day++;
  game.stats.days++;
  if (game.day > DAYS_PER_SEASON) {
    const goal = { ...game.goal };
    game.day = 1;
    game.season = (game.season + 1) % 4;
    if (game.season === 0) game.year++;
    const next = SEASONS[game.season];
    let died = 0;
    for (const plot of allPlots(game)) {
      if (plot.crop && !plot.crop.dead && !CROP_BY_ID[plot.crop.id].seasons.includes(next.id)) {
        plot.crop.dead = true;
        died++;
      }
    }
    const target = SEASON_GOALS[SEASONS[(game.season + 3) % 4].id];
    const met = goal.earned >= target.coins && goal.delivered >= target.qty;
    if (met) earn(game, 500); // the season's goal pays a bonus as the season closes
    s.seasonTurn = { name: next.name, died, goal, met };
    game.goal = { earned: 0, delivered: 0 };
  }

  advanceWeather(game);
  morning(game);
  marketNight(game);
  s.lapsed = ordersNight(game);
  s.festival = festivalOn(SEASONS[game.season].id, game.day);
  if (s.festival?.effect === 'contest' && game.harvest.pumpkin > 0) { // the Gourd Fair judges your best pumpkin
    game.harvest.pumpkin--;
    earn(game, 600);
    s.prize = 600;
  }
  game.ledger.push(s);
  if (game.ledger.length > 28) game.ledger.shift();
  game.lastSummary = s;
  return s;
}

/** Morning chores the world does for you: rain soaks the beds, sprinklers run, the compost bin fills. */
function morning(game) {
  const wx = WEATHER[game.weather.today];
  for (const plot of allPlots(game)) {
    if (wx.soak > 0) plot.moisture = Math.max(plot.moisture, wx.soak);
    if (game.upgrades.sprinkler && plot.bed < 2) plot.moisture = Math.max(plot.moisture, 0.8);
  }
  game.compost = Math.min(9, game.compost + (game.upgrades.compost2 ? 3 : 1));
  game.clock = DAY_START;
  game.energy = 100;
  game.ledgerToday = 0;
}
