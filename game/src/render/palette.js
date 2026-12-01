// Bramblewick's own palette and the small canvas helpers every painter shares (rounded panels, colour mixing,
// text with a soft shadow). One place to change the look of the whole game.
export const INK = '#3a2a1f';
export const PAPER = '#f6ecd6';
export const PAPER_DARK = '#e8d8b6';
export const TERRACOTTA = '#c4623a';
export const SAGE = '#6f9150';
export const PLUM = '#7a4767';
export const SKY = '#7fb7d0';
export const GOLD = '#e8b040';
export const WATER = '#5aa6d8';
export const SOIL_DRY = '#b08a5c';
export const SOIL_WET = '#5e3f28';
export const WOOD = '#9a6a3e';
export const WOOD_DARK = '#6b4526';

export const FONT = '"Trebuchet MS", "Segoe UI", "DejaVu Sans", sans-serif';
export const SERIF = 'Georgia, "DejaVu Serif", serif';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A parchment card with an ink outline and a drop shadow: every HUD panel is one. */
export function card(ctx, x, y, w, h, fill = PAPER, r = 10) {
  ctx.save();
  ctx.fillStyle = 'rgba(40,26,14,0.28)';
  roundRect(ctx, x + 2, y + 4, w, h, r);
  ctx.fill();
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = 'rgba(58,42,31,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function text(ctx, str, x, y, { size = 14, color = INK, align = 'left', weight = '600', font = FONT, base = 'alphabetic' } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  ctx.fillText(str, x, y);
}

/** Mix two #rrggbb colours: t = 0 gives a, t = 1 gives b. */
export function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (p, s) => (p >> s) & 255;
  const c = (s) => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * t);
  return `#${((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1)}`;
}

export const shade = (hex, t) => (t < 0 ? mix(hex, '#000000', -t) : mix(hex, '#ffffff', t));

export function ellipse(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
}
