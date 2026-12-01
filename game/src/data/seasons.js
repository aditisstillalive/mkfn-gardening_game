// The year: four seasons of 28 days, the weather each season rolls, and the festivals pinned to the calendar.
export const DAYS_PER_SEASON = 28;
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#8cc06a', ink: '#3d6b2a', grass: ['#86b85c', '#7aad52', '#93c468'], light: 'rgba(255,248,220,0.06)',
    weather: { sun: 34, cloud: 26, rain: 30, storm: 6, frost: 4 } },
  { id: 'summer', name: 'Summer', color: '#f0b43c', ink: '#8a5a12', grass: ['#7db24e', '#71a646', '#8cbf58'], light: 'rgba(255,230,160,0.08)',
    weather: { sun: 44, heat: 22, cloud: 16, rain: 12, storm: 6 } },
  { id: 'autumn', name: 'Autumn', color: '#d9743a', ink: '#7a3414', grass: ['#9aa654', '#8f9a4a', '#a8ae5e'], light: 'rgba(255,200,140,0.07)',
    weather: { sun: 24, cloud: 28, rain: 28, storm: 12, frost: 8 } },
  { id: 'winter', name: 'Winter', color: '#8fb4d6', ink: '#2e5476', grass: ['#a9b8a2', '#9fae98', '#b4c2ae'], light: 'rgba(210,230,255,0.08)',
    weather: { cloud: 30, snow: 32, frost: 26, sun: 12 } },
];

// Weather kinds. `soak` sets every plot's moisture at least that high; `dry` is what a day takes out of the soil;
// `grow` multiplies the night's growth; `frost` kills crops that are not hardy.
export const WEATHER = {
  sun: { name: 'Sunny', dry: 0.42, soak: 0, grow: 1, icon: 'sun' },
  heat: { name: 'Heatwave', dry: 0.62, soak: 0, grow: 1, icon: 'heat' },
  cloud: { name: 'Overcast', dry: 0.26, soak: 0, grow: 1, icon: 'cloud' },
  rain: { name: 'Rain', dry: 0, soak: 0.9, grow: 1, icon: 'rain' },
  storm: { name: 'Storm', dry: 0, soak: 1, grow: 1, icon: 'storm', damage: 0.08 },
  frost: { name: 'Frost', dry: 0.16, soak: 0, grow: 0.5, icon: 'frost', frost: true },
  snow: { name: 'Snow', dry: 0.05, soak: 0.55, grow: 0.5, icon: 'snow' },
};

// Festivals: a day of the season with an effect the market and orders read.
export const FESTIVALS = [
  { season: 'spring', day: 14, name: 'Seedling Swap', effect: 'seeds', note: 'Seeds half price' },
  { season: 'summer', day: 20, name: 'Midsummer Market', effect: 'prices', note: 'All produce sells x1.5' },
  { season: 'autumn', day: 26, name: 'Gourd Fair', effect: 'contest', note: 'Best pumpkin wins 600c' },
  { season: 'winter', day: 24, name: 'Lantern Night', effect: 'prices', note: 'Flowers sell x2' },
];

export function festivalOn(seasonId, day) {
  return FESTIVALS.find((f) => f.season === seasonId && f.day === day) ?? null;
}
