// Seeded randomness (mulberry32). The generator keeps its state in a plain object so a saved game, and every
// screenshot scenario, replays the same weather, orders and sprouting.
export function makeRng(seed) {
  return { state: seed >>> 0 };
}

export function rand(rng) {
  rng.state = (rng.state + 0x6d2b79f5) >>> 0;
  let t = rng.state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const randInt = (rng, lo, hi) => lo + Math.floor(rand(rng) * (hi - lo + 1));
export const pick = (rng, list) => list[Math.floor(rand(rng) * list.length)];

/** Pick a key from a { key: weight } table. */
export function pickWeighted(rng, table) {
  const entries = Object.entries(table);
  let r = rand(rng) * entries.reduce((s, [, w]) => s + w, 0);
  for (const [key, w] of entries) {
    r -= w;
    if (r <= 0) return key;
  }
  return entries[entries.length - 1][0];
}

/** A stable pseudo-random number in [0,1) for a pair of integers: used for per-plot decoration that never changes. */
export function hash2(a, b) {
  let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
