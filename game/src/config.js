// The reef's chart: four waters, four lures, and every fish that answers them.
// A species favours a spot, a depth band and a lure; the bell minute triples
// whatever is landed while the drowned bell tolls.

export const SPOTS = [
  { id: 'bell-reef', name: '1 · Drowned Bell Reef', short: 'Bell Reef', note: 'deep · the bell sleeps here', sky: ['#0d4f57', '#7fc4b5', '#f2d492'], sea: ['#12808a', '#0a4a5e'], sun: '#ffd977' },
  { id: 'kelp-chapel', name: '2 · Kelp Chapel', short: 'Kelp Chapel', note: 'mid · green shade, slow fish', sky: ['#14532d', '#86c98f', '#f7e3a1'], sea: ['#1d7a6b', '#0b3d4a'], sun: '#ffe9a3' },
  { id: 'tide-steps', name: '3 · Tide Steps', short: 'Tide Steps', note: 'shallow · quick bites, small coin', sky: ['#7c4a12', '#e8a558', '#fbe3ae'], sea: ['#2a9db3', '#14586e'], sun: '#fff0b3' },
  { id: 'gilded-shoal', name: '4 · Gilded Shoal', short: 'Gilded Shoal', note: 'dusk · gold runs at last light', sky: ['#3b2a63', '#c96f4a', '#f7c873'], sea: ['#275f7e', '#102f4d'], sun: '#ffb347' },
];

export const DEPTHS = ['shallow', 'mid', 'deep'];

export const LURES = [
  { id: 'shrimp', name: 'Pink Shrimp', depth: 'shallow', bite: 1.25 },
  { id: 'spoon', name: 'Brass Spoon', depth: 'mid', bite: 1.0 },
  { id: 'crab', name: 'Mud Crab', depth: 'deep', bite: 0.9 },
  { id: 'minnow', name: 'Glass Minnow', depth: 'mid', bite: 1.1 },
];

// body, belly, fin, pattern: stripes | spots | scales | bell | plain
export const SPECIES = [
  { name: 'Reed Perch', spot: 2, depth: 'shallow', lure: 'shrimp', kg: [0.3, 0.9], coins: 9, rarity: 'common', body: '#7fae56', belly: '#e8f0c8', fin: '#e07840', pattern: 'stripes', strength: 0.35 },
  { name: 'Tide Sprat', spot: 2, depth: 'shallow', lure: 'minnow', kg: [0.2, 0.6], coins: 7, rarity: 'common', body: '#9fc6d8', belly: '#f4fbff', fin: '#5b8fa8', pattern: 'plain', strength: 0.3 },
  { name: 'Kelp Bass', spot: 1, depth: 'mid', lure: 'spoon', kg: [1.2, 3.1], coins: 26, rarity: 'common', body: '#3e7d4e', belly: '#cfe8b8', fin: '#2b5c39', pattern: 'spots', strength: 0.55 },
  { name: 'Chapel Carp', spot: 1, depth: 'deep', lure: 'crab', kg: [2.0, 5.2], coins: 44, rarity: 'uncommon', body: '#b8862e', belly: '#f7e3ae', fin: '#8a5a1a', pattern: 'scales', strength: 0.7 },
  { name: 'Oyster Bream', spot: 0, depth: 'mid', lure: 'crab', kg: [0.8, 2.2], coins: 21, rarity: 'common', body: '#c9b48a', belly: '#fbf3dd', fin: '#a8895a', pattern: 'scales', strength: 0.45 },
  { name: 'Mangrove Snapper', spot: 1, depth: 'shallow', lure: 'shrimp', kg: [1.0, 2.8], coins: 31, rarity: 'uncommon', body: '#d96a4a', belly: '#ffd9b0', fin: '#a83e28', pattern: 'plain', strength: 0.6 },
  { name: 'Gilded Koi', spot: 3, depth: 'mid', lure: 'minnow', kg: [1.5, 4.0], coins: 88, rarity: 'rare', body: '#f2b33d', belly: '#fff3d0', fin: '#d97b26', pattern: 'spots', strength: 0.75 },
  { name: 'Emberfin', spot: 3, depth: 'deep', lure: 'spoon', kg: [2.4, 5.6], coins: 96, rarity: 'rare', body: '#c93b2e', belly: '#ffc98a', fin: '#7e1f16', pattern: 'stripes', strength: 0.85 },
  { name: 'Young Tarpon', spot: 0, depth: 'shallow', lure: 'minnow', kg: [2.8, 6.4], coins: 64, rarity: 'uncommon', body: '#b8ccd4', belly: '#ffffff', fin: '#6e8a96', pattern: 'scales', strength: 0.9 },
  { name: 'Verdigris Wrasse', spot: 0, depth: 'deep', lure: 'spoon', kg: [1.8, 4.4], coins: 72, rarity: 'rare', body: '#2e9e8a', belly: '#c8f2df', fin: '#17685a', pattern: 'stripes', strength: 0.8 },
  { name: 'Bronze Bell Carp', spot: 0, depth: 'deep', lure: 'crab', kg: [9.0, 19.0], coins: 204, rarity: 'legend', body: '#c98a2d', belly: '#ffe9b0', fin: '#7a4d12', pattern: 'bell', strength: 1.35 },
  { name: 'Lantern Catfish', spot: 3, depth: 'deep', lure: 'crab', kg: [3.0, 7.2], coins: 81, rarity: 'rare', body: '#4a5a8a', belly: '#c8d4f2', fin: '#2c3860', pattern: 'spots', strength: 0.95 },
];

export const GEAR = [
  { id: 'rod', name: 'Bamboo Rod +', note: 'Longer casts, softer hook-set', price: 30 },
  { id: 'line', name: 'Braided Line', note: 'Holds +20 tension before snapping', price: 25 },
  { id: 'reel', name: 'Brass Reel', note: 'Faster retrieve, steadier drag', price: 35 },
  { id: 'chum', name: 'Chum Bucket', note: 'Fish gather sooner at your spot', price: 20 },
];

export const DAY_GOAL = 600;
export const SNAP_AT = 100;
