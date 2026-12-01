// Crop catalogue: every crop the allotment can grow, as plain data. The simulation reads growth, water and soil
// numbers from here, the market reads prices, and the plant artist reads `form`, `leaf`, `produce` and colours.
//   days    days of watered growth until the first harvest
//   regrow  days until a regrowing crop ripens again after picking (0 = single harvest, the plot empties)
//   water   soil moisture (0..1) the crop needs at day's end to grow that night
//   feed    soil fertility one harvest takes out (negative = a legume that puts it back)
//   hardy   survives frost nights
export const CROPS = [
  { id: 'radish', name: 'Radish', seasons: ['spring', 'autumn'], days: 4, regrow: 0, water: 0.35, feed: 0.06, seed: 10, price: 26, form: 'root', leaf: 'round', produce: 'round', colors: { leaf: '#6fa04b', fruit: '#d8435c', accent: '#f6eee6' } },
  { id: 'lettuce', name: 'Butter Lettuce', seasons: ['spring', 'autumn'], days: 5, regrow: 0, water: 0.5, feed: 0.06, seed: 14, price: 34, form: 'leafy', leaf: 'soft', produce: 'head', colors: { leaf: '#9bcf5f', fruit: '#b8e07a', accent: '#6f9e3c' } },
  { id: 'carrot', name: 'Carrot', seasons: ['spring', 'summer', 'autumn'], days: 7, regrow: 0, water: 0.42, feed: 0.08, seed: 16, price: 48, form: 'root', leaf: 'feather', produce: 'long', colors: { leaf: '#5f9a3c', fruit: '#ee8a2c', accent: '#c96a1a' } },
  { id: 'pea', name: 'Snap Pea', seasons: ['spring'], days: 8, regrow: 3, water: 0.45, feed: -0.08, seed: 24, price: 30, form: 'vine', leaf: 'soft', produce: 'pod', colors: { leaf: '#79b450', fruit: '#8fd05a', accent: '#f2f4ee' } },
  { id: 'strawberry', name: 'Strawberry', seasons: ['spring'], days: 9, regrow: 4, water: 0.5, feed: 0.06, seed: 40, price: 44, form: 'sprawl', leaf: 'toothed', produce: 'berry', colors: { leaf: '#4f8f3e', fruit: '#e0384a', accent: '#fbfaf2' } },
  { id: 'tulip', name: 'Tulip', seasons: ['spring'], days: 6, regrow: 0, water: 0.35, feed: 0.04, seed: 22, price: 58, form: 'bloom', leaf: 'spike', produce: 'cup', colors: { leaf: '#6aa65a', fruit: '#e8506a', accent: '#ffd25a' } },
  { id: 'potato', name: 'Potato', seasons: ['spring', 'summer'], days: 9, regrow: 0, water: 0.4, feed: 0.1, seed: 18, price: 56, form: 'bush', leaf: 'soft', produce: 'tuber', colors: { leaf: '#5d9441', fruit: '#c79a5e', accent: '#f1eef8' } },
  { id: 'garlic', name: 'Garlic', seasons: ['winter', 'spring'], days: 11, regrow: 0, water: 0.3, feed: 0.06, seed: 20, price: 70, form: 'root', leaf: 'spike', produce: 'bulb', colors: { leaf: '#7fae5e', fruit: '#f3ecdc', accent: '#b88aa8' } },
  { id: 'tomato', name: 'Tomato', seasons: ['summer'], days: 10, regrow: 3, water: 0.55, feed: 0.1, seed: 34, price: 40, form: 'vine', leaf: 'toothed', produce: 'round', colors: { leaf: '#4e8c35', fruit: '#e2402f', accent: '#ffd23f' } },
  { id: 'pepper', name: 'Sweet Pepper', seasons: ['summer'], days: 9, regrow: 3, water: 0.5, feed: 0.08, seed: 30, price: 36, form: 'vine', leaf: 'soft', produce: 'long', colors: { leaf: '#4c8a3a', fruit: '#f0a020', accent: '#f6f2ea' } },
  { id: 'bean', name: 'Runner Bean', seasons: ['summer'], days: 7, regrow: 3, water: 0.45, feed: -0.1, seed: 22, price: 26, form: 'vine', leaf: 'heart', produce: 'pod', colors: { leaf: '#5a9a42', fruit: '#6fb84a', accent: '#ea5a3c' } },
  { id: 'corn', name: 'Sweetcorn', seasons: ['summer'], days: 12, regrow: 0, water: 0.5, feed: 0.12, seed: 26, price: 92, form: 'tall', leaf: 'blade', produce: 'ear', colors: { leaf: '#6aa244', fruit: '#f2d04a', accent: '#c9a05a' } },
  { id: 'sunflower', name: 'Sunflower', seasons: ['summer', 'autumn'], days: 10, regrow: 0, water: 0.4, feed: 0.08, seed: 24, price: 80, form: 'tall', leaf: 'heart', produce: 'disc', colors: { leaf: '#5f9a3a', fruit: '#f7c22a', accent: '#6b3e1e' } },
  { id: 'melon', name: 'Honey Melon', seasons: ['summer'], days: 12, regrow: 0, water: 0.6, feed: 0.12, seed: 46, price: 150, form: 'sprawl', leaf: 'lobed', produce: 'gourd', colors: { leaf: '#5b9a3a', fruit: '#c8d86a', accent: '#8aa83a' } },
  { id: 'eggplant', name: 'Aubergine', seasons: ['summer', 'autumn'], days: 10, regrow: 4, water: 0.5, feed: 0.08, seed: 32, price: 42, form: 'vine', leaf: 'lobed', produce: 'long', colors: { leaf: '#4f8743', fruit: '#6a3a86', accent: '#b98ad8' } },
  { id: 'dahlia', name: 'Dahlia', seasons: ['summer', 'autumn'], days: 9, regrow: 4, water: 0.45, feed: 0.06, seed: 38, price: 54, form: 'bloom', leaf: 'toothed', produce: 'pompom', colors: { leaf: '#4f8a3e', fruit: '#d6408a', accent: '#ffcf5a' } },
  { id: 'cucumber', name: 'Cucumber', seasons: ['summer'], days: 8, regrow: 3, water: 0.6, feed: 0.08, seed: 28, price: 32, form: 'vine', leaf: 'lobed', produce: 'long', colors: { leaf: '#4f9440', fruit: '#4f8a34', accent: '#f4d84a' } },
  { id: 'courgette', name: 'Courgette', seasons: ['summer'], days: 7, regrow: 3, water: 0.55, feed: 0.08, seed: 26, price: 30, form: 'sprawl', leaf: 'lobed', produce: 'long', colors: { leaf: '#5a9a44', fruit: '#3f7a30', accent: '#f6c42c' } },
  { id: 'basil', name: 'Sweet Basil', seasons: ['summer'], days: 5, regrow: 2, water: 0.5, feed: 0.04, seed: 18, price: 22, form: 'leafy', leaf: 'soft', produce: 'head', colors: { leaf: '#58a83e', fruit: '#7cc85a', accent: '#3f8a2e' } },
  { id: 'lavender', name: 'Lavender', seasons: ['summer'], days: 11, regrow: 5, water: 0.25, feed: 0.03, seed: 36, price: 64, form: 'bloom', leaf: 'spike', produce: 'spire', colors: { leaf: '#8aa88a', fruit: '#8a6ac8', accent: '#b8a0e8' } },
  { id: 'pumpkin', name: 'Pumpkin', seasons: ['autumn'], days: 13, regrow: 0, water: 0.55, feed: 0.14, seed: 50, price: 180, form: 'sprawl', leaf: 'lobed', produce: 'gourd', colors: { leaf: '#5c923a', fruit: '#ee7f22', accent: '#3f6a28' } },
  { id: 'squash', name: 'Butternut', seasons: ['autumn'], days: 8, regrow: 4, water: 0.5, feed: 0.1, seed: 34, price: 46, form: 'sprawl', leaf: 'lobed', produce: 'long', colors: { leaf: '#5a9440', fruit: '#e7b45c', accent: '#f4d27a' } },
  { id: 'beet', name: 'Beetroot', seasons: ['spring', 'summer', 'autumn'], days: 6, regrow: 0, water: 0.42, feed: 0.06, seed: 14, price: 38, form: 'root', leaf: 'round', produce: 'round', colors: { leaf: '#5f8a3a', fruit: '#8e2650', accent: '#c23a6c' } },
  { id: 'kale', name: 'Curly Kale', seasons: ['autumn', 'winter'], days: 6, regrow: 3, water: 0.4, feed: 0.06, seed: 20, price: 30, form: 'leafy', leaf: 'frilly', produce: 'head', colors: { leaf: '#3e7448', fruit: '#4f8a5a', accent: '#7c5a8e' } },
  { id: 'cabbage', name: 'Cabbage', seasons: ['autumn', 'winter'], days: 10, regrow: 0, water: 0.5, feed: 0.12, seed: 22, price: 88, form: 'leafy', leaf: 'cup', produce: 'head', colors: { leaf: '#7fae7a', fruit: '#a9d39a', accent: '#5d8f62' } },
  { id: 'chard', name: 'Rainbow Chard', seasons: ['spring', 'summer', 'autumn', 'winter'], days: 6, regrow: 3, water: 0.46, feed: 0.06, seed: 22, price: 28, form: 'leafy', leaf: 'stem', produce: 'head', colors: { leaf: '#3f7a3a', fruit: '#e4405a', accent: '#f2c23a' } },
  { id: 'leek', name: 'Leek', seasons: ['winter'], days: 9, regrow: 0, water: 0.4, feed: 0.08, seed: 18, price: 64, form: 'root', leaf: 'spike', produce: 'stalk', colors: { leaf: '#5d9a6a', fruit: '#eef2dc', accent: '#9fc68a' } },
  { id: 'snowdrop', name: 'Snowdrop', seasons: ['winter'], days: 7, regrow: 0, water: 0.3, feed: 0.03, seed: 26, price: 60, form: 'bloom', leaf: 'spike', produce: 'bell', colors: { leaf: '#6e9e7a', fruit: '#f7f9fb', accent: '#a8d07a' } },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// Growth stages every crop passes through; the artist draws each one, the almanac lists them.
export const STAGES = ['Seed', 'Sprout', 'Leafing', 'Budding', 'Ripe'];

/** The visual growth stage (0..4) for a crop that has grown `growth` of its `days`. */
export function stageFor(crop, growth) {
  if (growth >= crop.days) return 4;
  const p = growth / crop.days;
  if (p < 0.15) return 0;
  if (p < 0.4) return 1;
  if (p < 0.7) return 2;
  return 3;
}

/** Coins a plot earns per day of the season from this crop: the almanac's planning number. */
export function coinsPerDay(crop) {
  if (crop.regrow > 0) return (crop.price - crop.seed / 4) / crop.regrow;
  return (crop.price - crop.seed) / crop.days;
}
