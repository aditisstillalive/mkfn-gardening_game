// Progression data: the tools on the hotbar, the upgrades the market sells, the village patrons who place
// orders, and the goal each season sets. The market and the HUD read these; nothing here has behaviour.
export const TOOLS = [
  { id: 'hoe', key: '1', name: 'Hoe', hint: 'Till soil, clear spent plants' },
  { id: 'can', key: '2', name: 'Watering Can', hint: 'Water a plot; refill at the well' },
  { id: 'seeds', key: '3', name: 'Seed Pouch', hint: 'Sow the selected seed (Q / R to change)' },
  { id: 'basket', key: '4', name: 'Basket', hint: 'Harvest ripe crops' },
  { id: 'compost', key: '5', name: 'Compost', hint: 'Feed tired soil (+fertility)' },
];

export const UPGRADES = [
  { id: 'can2', name: 'Copper Can', cost: 350, tier: 1, desc: 'Can holds 20 pours, waters a 3-plot row', needs: null },
  { id: 'can3', name: 'Brass Rose Can', cost: 900, tier: 2, desc: 'Can holds 36 pours, waters a 3x3 patch', needs: 'can2' },
  { id: 'sprinkler', name: 'Bed Sprinklers', cost: 700, tier: 2, desc: 'Two beds water themselves each morning', needs: 'can2' },
  { id: 'bed6', name: 'Sixth Raised Bed', cost: 500, tier: 1, desc: 'Build the last bed: +12 plots', needs: null },
  { id: 'compost2', name: 'Hot Compost Bay', cost: 420, tier: 1, desc: 'Compost bin makes 3 loads a day', needs: null },
  { id: 'coldframe', name: 'Cold Frames', cost: 1200, tier: 3, desc: 'Frost no longer harms bed 1 and 2', needs: 'sprinkler' },
  { id: 'cart', name: 'Market Cart', cost: 800, tier: 2, desc: 'Sell prices +15%, one more order slot', needs: 'bed6' },
];

export const PATRONS = [
  { id: 'baker', name: 'Mirelle', trade: 'the baker', color: '#d98a4a' },
  { id: 'inn', name: 'Tobiah', trade: 'Ferrow Inn', color: '#7a5aa0' },
  { id: 'cafe', name: 'Odalie', trade: 'Lark Cafe', color: '#3f8f8a' },
  { id: 'florist', name: 'Wren', trade: 'the florist', color: '#d0507a' },
  { id: 'school', name: 'Pell', trade: 'school kitchen', color: '#4f7fc0' },
];

// One headline goal per season: earn a sum by the last day and deliver a showpiece crop.
export const SEASON_GOALS = {
  spring: { coins: 1200, crop: 'strawberry', qty: 12, title: 'Fill the Swap tables' },
  summer: { coins: 2400, crop: 'melon', qty: 6, title: 'Midsummer showpiece' },
  autumn: { coins: 3200, crop: 'pumpkin', qty: 4, title: 'Win the Gourd Fair' },
  winter: { coins: 1600, crop: 'leek', qty: 10, title: 'Lantern Night supper' },
};

export const START_KIT = { coins: 260, seeds: { radish: 10, lettuce: 6, carrot: 8, pea: 4, strawberry: 4, tulip: 4 } };
