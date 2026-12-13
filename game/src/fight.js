// Cast, bite, hook, fight: a catch you read rather than mash.
// The fish telegraphs its surge and its dart; holding through a surge is how
// lines snap, and leaning against the dart is how big fish come home.

import { LURES, SPECIES } from './config.js';
import { snapLimit } from './state.js';

export function pickFish(g, ui) {
  const lure = LURES[ui.lure];
  const pool = SPECIES.map((sp) => {
    let w = sp.rarity === 'legend' ? 0.6 : sp.rarity === 'rare' ? 2.2 : sp.rarity === 'uncommon' ? 4 : 7;
    if (sp.spot === ui.spot) w *= 3.2;
    if (sp.depth === ui.depth) w *= 2.4;
    if (sp.lure === lure.id) w *= 2.6;
    if (sp.rarity === 'legend' && !(ui.spot === 0 && ui.depth === 'deep')) w *= 0.04;
    return { sp, w };
  });
  let total = pool.reduce((a, p) => a + p.w, 0), roll = g.rnd() * total;
  let chosen = pool[0].sp;
  for (const p of pool) { roll -= p.w; if (roll <= 0) { chosen = p.sp; break; } }
  const kg = chosen.kg[0] + g.rnd() * (chosen.kg[1] - chosen.kg[0]);
  return { species: chosen, kg, coins: Math.round(chosen.coins * (0.55 + kg / chosen.kg[1])) };
}

export function newFight() {
  return {
    phase: 'idle', // idle | charging | cast | waiting | bite | fight | landed | snapped
    power: 0, bobber: null, wait: 0, biteAt: 0, fish: null,
    tension: 0, distance: 0, surge: 0, surgeIn: 0, dart: 0, dartIn: 0,
    perfect: false, banner: '', sub: '', hot: false, timer: 0,
  };
}

export function startCharge(f) {
  if (f.phase !== 'idle') return;
  f.phase = 'charging'; f.power = 0;
  f.banner = 'HOLD… RELEASE TO CAST'; f.sub = 'aim with the mouse — deeper water, bigger fish'; f.hot = false;
}

export function releaseCast(g, ui, f, aimX) {
  if (f.phase !== 'charging') return;
  const reach = 380 + f.power * 4.6 + g.gear.rod * 40;
  f.bobber = { x: Math.min(900, Math.max(300, aimX || reach)), y: 356 };
  f.phase = 'waiting';
  const lure = LURES[ui.lure];
  f.wait = (2.6 + g.rnd() * 3.4) / (lure.bite + g.gear.chum * 0.3);
  f.banner = 'THE LINE SETTLES…'; f.sub = `${LURES[ui.lure].name} · ${ui.depth} water — watch for the flash`; f.hot = false;
  g.minutes += 4;
}

export function tickWaiting(g, ui, f, dt) {
  if (f.phase === 'waiting') {
    f.wait -= dt;
    if (f.wait <= 0) {
      f.phase = 'bite'; f.biteAt = 0;
      f.fish = pickFish(g, ui);
      f.banner = 'IT BITES — HOOK NOW!'; f.sub = 'press SPACE on the flash for a perfect hook'; f.hot = true;
    }
  } else if (f.phase === 'bite') {
    f.biteAt += dt;
    if (f.biteAt > 1.15) {
      f.phase = 'idle'; f.fish = null; g.streak = 0;
      f.banner = 'IT SPAT THE HOOK'; f.sub = 'too slow — the flash is the moment'; f.hot = false; f.timer = 2.2;
    }
  }
}

export function hookFish(g, f) {
  if (f.phase !== 'bite') return false;
  f.perfect = f.biteAt < 0.42;
  f.phase = 'fight';
  f.distance = 16 + f.power * 0.16;
  f.tension = f.perfect ? 34 : 52;
  f.surge = 0; f.surgeIn = 1.6 + g.rnd() * 1.6;
  f.dart = 0; f.dartIn = 2.4 + g.rnd() * 2;
  const bell = g.minutes % 60 < 1 || g.minutes >= 18 * 60 + 50;
  f.banner = f.perfect ? `PERFECT HOOK — ${f.fish.species.name.toUpperCase()}!` : `HOOKED — ${f.fish.species.name.toUpperCase()}!`;
  f.sub = bell ? 'bell minute: land it for ×3 — ease off on the surge' : 'hold SPACE to reel — ease off when it surges';
  f.hot = f.fish.species.rarity === 'legend';
  return true;
}

// Returns 'landed' | 'snapped' | null.
export function tickFight(g, f, dt, holding, lean) {
  if (f.phase !== 'fight') return null;
  const sp = f.fish.species;
  f.surgeIn -= dt; f.dartIn -= dt;
  if (f.surgeIn <= 0 && f.surge <= 0) { f.surge = 0.85 + sp.strength * 0.5; f.surgeIn = 2.2 + g.rnd() * 2.2; }
  if (f.surge > 0) f.surge -= dt;
  if (f.dartIn <= 0 && f.dart === 0) { f.dart = g.rnd() < 0.5 ? -1 : 1; f.dartIn = 1.1; }
  else if (f.dart !== 0 && f.dartIn <= 0) { f.dart = 0; f.dartIn = 2.6 + g.rnd() * 2.4; }
  const surging = f.surge > 0;
  const leanRight = f.dart !== 0 && lean === -f.dart;
  const leanWrong = f.dart !== 0 && lean === f.dart;
  if (holding) {
    f.distance -= dt * (2.1 + g.gear.reel * 0.55) * (surging ? 0.35 : 1);
    f.tension += dt * (13 + sp.strength * 15) * (surging ? 2.5 : 1) * (leanWrong ? 1.7 : 1);
  } else {
    f.tension -= dt * 30;
    f.distance += dt * (surging ? 1.7 : 0.35) * sp.strength;
  }
  if (leanRight) { f.tension -= dt * 9; f.distance -= dt * 0.8; }
  f.tension = Math.max(4, f.tension);
  f.distance = Math.min(34, f.distance);
  if (surging) { f.banner = 'IT SURGES — EASE OFF!'; f.hot = true; }
  else if (f.dart !== 0) { f.banner = f.dart > 0 ? 'IT DARTS RIGHT — LEAN A!' : 'IT DARTS LEFT — LEAN D!'; f.hot = false; }
  else { f.banner = `REEL IT IN — ${sp.name.toUpperCase()} ${f.fish.kg.toFixed(1)} KG`; f.hot = sp.rarity === 'legend'; }
  f.sub = `tension ${Math.round(f.tension)} of ${snapLimit(g)} · ${f.distance.toFixed(1)} m out${f.perfect ? ' · perfect hook' : ''}`;
  if (f.tension >= snapLimit(g)) {
    f.phase = 'snapped'; f.timer = 2.6; g.streak = 0;
    f.banner = 'THE LINE SNAPS!'; f.sub = `${sp.name} takes the ${'lure'} and the story`; f.hot = true;
    return 'snapped';
  }
  if (f.distance <= 0.4) { f.phase = 'landed'; f.timer = 3; return 'landed'; }
  return null;
}
