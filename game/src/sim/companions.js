// Companion planting: where you sow matters. Flowers in bloom bring bees that add a pick to fruiting neighbours,
// legumes feed the soil of the plots beside them each night, and basil hurries tomatoes and peppers along.
import { CROP_BY_ID, stageFor } from '../data/crops.js';
import { BED_COLS, BED_ROWS } from '../data/garden-layout.js';

const FRUITING = new Set(['vine', 'sprawl', 'tall']);
const LEGUMES = new Set(['pea', 'bean']);
const BASIL_LOVERS = new Set(['tomato', 'pepper', 'eggplant']);

export function neighbours(game, plot) {
  const bed = game.beds[plot.bed];
  return [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .map(([dc, dr]) => [plot.c + dc, plot.r + dr])
    .filter(([c, r]) => c >= 0 && r >= 0 && c < BED_COLS && r < BED_ROWS)
    .map(([c, r]) => bed.plots[r * BED_COLS + c]);
}

const living = (p) => p.crop && !p.crop.dead;
const blooming = (p) => living(p) && CROP_BY_ID[p.crop.id].form === 'bloom' && stageFor(CROP_BY_ID[p.crop.id], p.crop.growth) >= 3;

/** The bonuses a plot's crop gets from its neighbours: { bees, basil, legume } with the helper's name. */
export function companionBonus(game, plot) {
  const out = { bees: null, basil: null, legume: null };
  if (!living(plot)) return out;
  const crop = CROP_BY_ID[plot.crop.id];
  for (const n of neighbours(game, plot)) {
    if (!living(n)) continue;
    const name = CROP_BY_ID[n.crop.id].name;
    if (FRUITING.has(crop.form) && blooming(n)) out.bees = name;
    if (BASIL_LOVERS.has(crop.id) && n.crop.id === 'basil') out.basil = name;
    if (LEGUMES.has(n.crop.id)) out.legume = name;
  }
  return out;
}

/** Overnight: every legume feeds the soil next to it a little. */
export function legumesFeedSoil(game) {
  for (const bed of game.beds) {
    if (bed.locked) continue;
    for (const p of bed.plots) {
      if (living(p) && LEGUMES.has(p.crop.id)) for (const n of neighbours(game, p)) n.fertility = Math.min(1, n.fertility + 0.03);
    }
  }
}
