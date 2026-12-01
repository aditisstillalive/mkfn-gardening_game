// The plot inspector: a small card beside the plot under the cursor with what the soil and crop are doing: growth
// stage and days to ripe, tonight's moisture against the crop's need, fertility, and what will happen overnight.
import { CROP_BY_ID, STAGES, stageFor } from '../data/crops.js';
import { PLOT } from '../data/garden-layout.js';
import { isRipe } from '../sim/garden-actions.js';
import { companionBonus } from '../sim/companions.js';
import { drawProduce } from './produce-art.js';
import { card, roundRect, text, shade, INK, WATER, SAGE, TERRACOTTA, GOLD } from './palette.js';

export function drawPlotInspector(ctx, game, plot) {
  if (!plot || game.beds[plot.bed].locked) return;
  const pals = companionBonus(game, plot);
  const help = [pals.bees && `bees from ${pals.bees}: +1 pick`, pals.basil && 'basil: grows 25% faster', pals.legume && `${pals.legume} feeds this soil`].filter(Boolean);
  const w = 190, h = (plot.crop ? 112 : 78) + help.length * 16 + (help.length ? 6 : 0);
  const x = plot.x + PLOT + 190 > 1000 ? plot.x - w - 8 : plot.x + PLOT + 8;
  const y = Math.max(96, Math.min(plot.y - 10, 700 - h));
  card(ctx, x, y, w, h, 'rgba(250,243,226,0.97)', 9);
  let ty = y + 20;
  const c = plot.crop && CROP_BY_ID[plot.crop.id];
  if (c) {
    drawProduce(ctx, c, x + 16, y + 16, 18);
    text(ctx, c.name, x + 30, ty, { size: 13, weight: '800' });
    const st = stageFor(c, plot.crop.growth);
    const status = plot.crop.dead ? 'Withered' : isRipe(plot) ? 'Ripe: pick it!' : `${STAGES[st]} · ${Math.ceil(c.days - plot.crop.growth)}d to ripe`;
    text(ctx, status, x + 10, ty + 17, { size: 11.5, color: plot.crop.dead ? TERRACOTTA : isRipe(plot) ? shade(GOLD, -0.35) : shade(INK, 0.25), weight: '700' });
    meter(ctx, x + 10, ty + 24, w - 20, plot.crop.growth / c.days, SAGE, `growth ${Math.floor(plot.crop.growth)}/${c.days}d`);
    ty += 40;
  } else {
    text(ctx, plot.tilled ? 'Tilled soil, ready to sow' : 'Untilled: use the hoe', x + 10, ty, { size: 12.5, weight: '800' });
  }
  meter(ctx, x + 10, ty + 6, w - 20, plot.moisture, WATER, `moisture ${Math.round(plot.moisture * 100)}%`, c ? c.water : null);
  meter(ctx, x + 10, ty + 34, w - 20, plot.fertility, '#8a5a2e', `soil ${plot.fertility > 0.75 ? 'rich · x2 harvest' : plot.fertility < 0.3 ? 'tired · slow' : 'fair'} ${Math.round(plot.fertility * 100)}%`);
  help.forEach((line, i) => text(ctx, `✿ ${line}`, x + 10, ty + 68 + i * 16, { size: 10.5, color: '#7a4767', weight: '800' }));
}

function meter(ctx, x, y, w, frac, col, label, mark = null) {
  text(ctx, label, x, y + 9, { size: 10.5, color: shade(INK, 0.2), weight: '700' });
  ctx.fillStyle = '#e4d4b0'; roundRect(ctx, x, y + 13, w, 7, 3.5); ctx.fill();
  ctx.fillStyle = col; roundRect(ctx, x, y + 13, Math.max(7, w * Math.min(1, frac)), 7, 3.5); ctx.fill();
  if (mark !== null) { // the crop's nightly need
    ctx.fillStyle = INK; ctx.fillRect(x + w * mark - 1, y + 10, 2.5, 13);
    text(ctx, `need ${Math.round(mark * 100)}%`, x + w, y + 9, { size: 10, align: 'right', color: frac >= mark ? SAGE : TERRACOTTA, weight: '800' });
  }
}
