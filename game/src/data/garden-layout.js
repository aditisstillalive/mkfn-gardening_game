// The allotment's map in world pixels (the garden view is 1000 x 800): six raised beds of 4 x 3 plots, the well,
// the compost bin and the market cart. The simulation builds its plots from BEDS; the renderer draws the rest.
export const VIEW = { w: 1000, h: 800 };
export const PLOT = 64;
export const BED_COLS = 4;
export const BED_ROWS = 3;

export const BEDS = [
  { x: 52, y: 112 }, { x: 372, y: 112 }, { x: 692, y: 112 },
  { x: 52, y: 352 }, { x: 372, y: 352 }, { x: 692, y: 352, lockedBy: 'bed6' },
];

export const PROPS = {
  well: { x: 92, y: 652, r: 40 },
  compost: { x: 226, y: 652, w: 92, h: 58 },
  cart: { x: 846, y: 634, w: 128, h: 82 },
  board: { x: 720, y: 622, w: 70, h: 60 },
};

// Where the gardener can stand: the whole view except the beds' frames (paths run between them).
export const WALK = { x0: 24, y0: 92, x1: 976, y1: 716 };

export function bedRect(bed) {
  return { x: bed.x - 12, y: bed.y - 12, w: BED_COLS * PLOT + 24, h: BED_ROWS * PLOT + 26 };
}
