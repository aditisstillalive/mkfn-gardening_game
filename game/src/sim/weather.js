// Weather: each day's kind is rolled from its season's table, four days ahead, so the forecast on the HUD is
// the weather that will actually come. Rain and snow water the beds; heat dries them; frost bites tender crops.
import { pickWeighted } from '../core/rng.js';
import { SEASONS, WEATHER, DAYS_PER_SEASON } from '../data/seasons.js';

function seasonAhead(game, offset) {
  const d = game.day - 1 + offset;
  return SEASONS[(game.season + Math.floor(d / DAYS_PER_SEASON)) % 4];
}

/** Roll `n` days of weather starting today. */
export function rollForecast(game, n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(rollDay(game, i));
  return out;
}

function rollDay(game, offset) {
  const season = seasonAhead(game, offset);
  // The first day of spring is always fair, so a new garden starts in sunshine.
  if (game.year === 1 && game.season === 0 && game.day - 1 + offset === 0) return 'sun';
  return pickWeighted(game.rng, season.weather);
}

/** Move the weather on one day: tomorrow's forecast becomes today, a new day joins the end. */
export function advanceWeather(game) {
  game.weather.today = game.weather.forecast.shift();
  game.weather.forecast.push(rollDay(game, game.weather.forecast.length + 1));
}

export const weatherOf = (game) => WEATHER[game.weather.today];
export const isWet = (kind) => WEATHER[kind].soak > 0;
