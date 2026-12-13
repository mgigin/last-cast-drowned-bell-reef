// One day on the reef: clock, purse, ledger, gear and the bell's tolling.
// The day runs 06:00 to 19:00; the drowned bell tolls on each hour and the
// minute after a toll pays triple for anything landed in it.

import { DAY_GOAL, GEAR } from './config.js';

export function makeDay(seed = 7) {
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  return {
    rnd,
    day: 1,
    minutes: 6 * 60,
    coins: 63,
    caught: 0,
    dayWorth: 0,
    ledger: [],
    speciesSeen: new Set(),
    gear: { rod: 0, line: 0, reel: 0, chum: 0 },
    streak: 0,
    bestKg: 0,
    order: { name: 'Innkeeper: 2 Oyster Bream', need: 2, have: 0, bonus: 55, species: 'Oyster Bream' },
    message: 'Cast where the bell sleeps.',
  };
}

export const clockText = (g) => {
  const h = Math.floor(g.minutes / 60), m = Math.floor(g.minutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export const phaseOfDay = (g) => {
  const h = g.minutes / 60;
  if (h < 8) return 'dawn';
  if (h < 12) return 'morning';
  if (h < 16) return 'afternoon';
  if (h < 18) return 'golden hour';
  return 'last light';
};

// Seconds until the next toll, and whether we are inside a bell minute.
export function bellState(g) {
  const intoHour = g.minutes % 60;
  return {
    tolling: intoHour < 1,
    secondsToToll: Math.max(0, Math.round((60 - intoHour) * 60)),
    lastCast: g.minutes >= 18 * 60 + 50,
  };
}

export function landCatch(g, fish) {
  const bell = bellState(g);
  const mult = bell.tolling || bell.lastCast ? 3 : 1;
  const paid = Math.round(fish.coins * mult * (1 + g.streak * 0.08));
  g.caught += 1;
  g.dayWorth += paid;
  g.coins += paid;
  g.streak += 1;
  g.bestKg = Math.max(g.bestKg, fish.kg);
  g.speciesSeen.add(fish.species.name);
  g.ledger.unshift({ name: fish.species.name, kg: fish.kg, coins: paid, rarity: fish.species.rarity, mult });
  if (g.order.species === fish.species.name && g.order.have < g.order.need) {
    g.order.have += 1;
    if (g.order.have === g.order.need) { g.coins += g.order.bonus; g.dayWorth += g.order.bonus; }
  }
  g.minutes += 14;
  return paid;
}

export function buyGear(g, id) {
  const item = GEAR.find((x) => x.id === id);
  if (!item || g.gear[id] >= 3 || g.coins < item.price) return false;
  g.coins -= item.price;
  g.gear[id] += 1;
  return true;
}

export const goalLine = (g) => `${g.dayWorth} / ${DAY_GOAL} coins`;
export const snapLimit = (g) => 100 + g.gear.line * 20;
