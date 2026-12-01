// What the gardener's hands do to a plot: till, sow, water, harvest, compost, refill the can. Each action changes
// the game at once and returns an outcome { ok, text, kind } that the feedback layer turns into pops and sounds.
import { CROP_BY_ID, stageFor } from '../data/crops.js';
import { PLOT, BED_COLS, BED_ROWS } from '../data/garden-layout.js';
import { SEASONS } from '../data/seasons.js';
import { SEASON_GOALS } from '../data/progression.js';
import { companionBonus } from './companions.js';

const ENERGY = { hoe: 2, water: 1, sow: 1, harvest: 0.5, compost: 1 };

export function plotAt(game, x, y) {
  for (const bed of game.beds) {
    if (x < bed.x || y < bed.y || x >= bed.x + BED_COLS * PLOT || y >= bed.y + BED_ROWS * PLOT) continue;
    return bed.plots[Math.floor((y - bed.y) / PLOT) * BED_COLS + Math.floor((x - bed.x) / PLOT)];
  }
  return null;
}

export const isRipe = (plot) => !!plot.crop && !plot.crop.dead && plot.crop.growth >= CROP_BY_ID[plot.crop.id].days;
export const stageOf = (plot) => stageFor(CROP_BY_ID[plot.crop.id], plot.crop.growth);
export const isThirsty = (plot) => !!plot.crop && !plot.crop.dead && !isRipe(plot) && plot.moisture < CROP_BY_ID[plot.crop.id].water;

const fail = (text) => ({ ok: false, text, kind: 'fail' });
function spend(game, what) {
  game.energy = Math.max(0, game.energy - ENERGY[what]);
}

/** Use the selected tool on a plot, the one entry point the controls call. */
export function useTool(game, plot) {
  if (!plot) return fail('Nothing to work here');
  if (game.beds[plot.bed].locked) return fail('This bed is not built yet');
  if (isRipe(plot)) return harvest(game, plot); // ripe crops come up with any tool: the quickest way to pick
  if (game.energy <= 0) return fail('Too tired: sleep (Z) to get your energy back');
  switch (game.tool) {
    case 'hoe': return till(game, plot);
    case 'can': return water(game, plot);
    case 'seeds': return sow(game, plot, game.seedSel);
    case 'basket': return harvest(game, plot);
    case 'compost': return compost(game, plot);
    default: return fail('Pick a tool (1-5)');
  }
}

export function till(game, plot) {
  if (plot.crop?.dead) {
    plot.crop = null;
    spend(game, 'hoe');
    return { ok: true, text: 'Cleared', kind: 'till' };
  }
  if (plot.crop) return fail('Something is growing here');
  if (plot.tilled) return fail('Already tilled');
  plot.tilled = true;
  spend(game, 'hoe');
  return { ok: true, text: 'Tilled', kind: 'till' };
}

export function sow(game, plot, id) {
  const crop = CROP_BY_ID[id];
  const season = SEASONS[game.season];
  if (!plot.tilled) return fail('Till the soil first');
  if (plot.crop) return fail('Plot is taken');
  if (!(game.seeds[id] > 0)) return fail(`No ${crop.name} seeds`);
  if (!crop.seasons.includes(season.id)) return fail(`${crop.name} won't grow in ${season.name}`);
  game.seeds[id] -= 1;
  plot.crop = { id, growth: 0, dry: 0, dead: false, harvests: 0 };
  game.stats.planted += 1;
  spend(game, 'sow');
  return { ok: true, text: `Sowed ${crop.name}`, kind: 'sow' };
}

/** The plots one pour reaches: the copper can waters a row of three, the brass rose a 3x3 patch. */
export function pourPattern(game, plot) {
  const bed = game.beds[plot.bed];
  const reach = game.upgrades.can3 ? [-1, 0, 1] : [0];
  const out = [];
  for (const dr of reach) {
    for (const dc of game.upgrades.can2 ? [-1, 0, 1] : [0]) {
      const c = plot.c + dc, r = plot.r + dr;
      if (c >= 0 && r >= 0 && c < BED_COLS && r < BED_ROWS) out.push(bed.plots[r * BED_COLS + c]);
    }
  }
  return out;
}

export function water(game, plot) {
  if (game.can.water <= 0) return fail('The can is empty: refill at the well');
  for (const p of pourPattern(game, plot)) {
    p.moisture = Math.min(1, p.moisture + 0.65);
    p.wateredToday = true;
  }
  game.can.water -= 1;
  game.stats.watered += 1;
  spend(game, 'water');
  return { ok: true, text: game.can.water === 0 ? 'Can empty' : 'Watered', kind: 'water' };
}

export function refillCan(game) {
  game.can.water = game.can.cap;
  return { ok: true, text: `Can full (${game.can.cap})`, kind: 'refill' };
}

export function harvest(game, plot) {
  if (!plot.crop) return fail('Nothing to pick');
  if (plot.crop.dead) return till(game, plot);
  if (!isRipe(plot)) return fail('Not ripe yet');
  const crop = CROP_BY_ID[plot.crop.id];
  const bees = companionBonus(game, plot).bees ? 1 : 0; // flowers next door: pollinated, one more to pick
  const bumper = (plot.fertility > 0.75 ? 2 : 1) + bees; // rich soil gives a double crop
  game.harvest[crop.id] = (game.harvest[crop.id] ?? 0) + bumper;
  game.stats.harvested += bumper;
  if (SEASON_GOALS[SEASONS[game.season].id].crop === crop.id) game.goal.delivered += bumper;
  plot.fertility = Math.max(0, Math.min(1, plot.fertility - crop.feed));
  if (crop.regrow > 0) {
    plot.crop.growth = crop.days - crop.regrow;
    plot.crop.harvests += 1;
  } else {
    plot.crop = null;
  }
  spend(game, 'harvest');
  return { ok: true, text: `+${bumper} ${crop.name}${bees ? ' (bees!)' : bumper > 1 ? ' (rich soil!)' : ''}`, kind: 'harvest', crop: crop.id, n: bumper };
}

export function compost(game, plot) {
  if (game.compost <= 0) return fail('Compost bin is empty');
  if (plot.fertility >= 0.98) return fail('Soil is already rich');
  game.compost -= 1;
  plot.fertility = Math.min(1, plot.fertility + 0.35);
  plot.tilled = true;
  spend(game, 'compost');
  return { ok: true, text: 'Soil fed', kind: 'compost' };
}
