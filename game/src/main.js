// The Last Cast at Drowned Bell Reef — one day, four waters, one bell.
// Cast where the bell sleeps, read the surge, and land the last fish before
// the toll triples it. Keyboard and mouse, offline, no network.

import { DEPTHS, LURES, SPOTS, SPECIES } from './config.js';
import { buyGear, landCatch, makeDay } from './state.js';
import { hookFish, newFight, releaseCast, startCharge, tickFight, tickWaiting } from './fight.js';
import { DECK_Y, H, HORIZON, RAIL_X, W, drawDrownedBell, drawFish, drawLine, drawPierFisher, drawShadowFish, drawSkySea, drawSplash, roundRect } from './scene.js';
import { drawBanner, drawBottom, drawIntent, drawOverlay, drawPlan, drawRail, drawTopBar, planPaid, text } from './hud.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const g = makeDay(Number(params.get('seed') || 7));
const ui = { spot: 0, depth: 'deep', lure: 2, overlay: null, aimX: 640 };
const f = newFight();
const keys = {};
let mouseDown = false, last = performance.now(), elapsed = 0, bellWasTolling = false;

function seedLedger(rows, caught, worth, coins, best) {
  g.ledger = rows; g.caught = caught; g.dayWorth = worth; g.coins = coins; g.bestKg = best;
  g.speciesSeen = new Set(rows.map((r) => r.name));
  g.streak = 4;
}

function presetCover() {
  g.minutes = 18 * 60 + 53;
  seedLedger([
    { name: 'Verdigris Wrasse', kg: 4.1, coins: 118, rarity: 'rare', mult: 1 },
    { name: 'Young Tarpon', kg: 5.8, coins: 96, rarity: 'uncommon', mult: 1 },
    { name: 'Oyster Bream', kg: 1.9, coins: 34, rarity: 'common', mult: 1 },
    { name: 'Chapel Carp', kg: 4.6, coins: 141, rarity: 'uncommon', mult: 3 },
    { name: 'Mangrove Snapper', kg: 2.4, coins: 97, rarity: 'uncommon', mult: 1 },
  ], 7, 486, 342, 5.8);
  g.speciesSeen = new Set([...g.speciesSeen, 'Reed Perch', 'Kelp Bass', 'Gilded Koi', 'Tide Sprat']);
  g.order.have = 1;
  f.phase = 'fight'; f.perfect = true;
  f.fish = { species: SPECIES.find((s) => s.name === 'Bronze Bell Carp'), kg: 18.6, coins: 204 };
  f.tension = 94; f.distance = 4.2; f.surge = 0.6;
  f.banner = 'THE BELL TRIPLES ONLY THE FISH ON YOUR LINE';
  f.sub = 'LAST CAST · bell tolls in 0:07 · Bronze Bell Carp 18.6 kg · EASE OFF!';
  f.hot = true;
}

function presetDusk() {
  ui.spot = 3; ui.depth = 'deep'; ui.lure = 1;
  g.minutes = 18 * 60;
  seedLedger([
    { name: 'Gilded Koi', kg: 3.7, coins: 132, rarity: 'rare', mult: 1 },
    { name: 'Emberfin', kg: 4.9, coins: 151, rarity: 'rare', mult: 1 },
    { name: 'Lantern Catfish', kg: 5.4, coins: 104, rarity: 'rare', mult: 1 },
    { name: 'Mangrove Snapper', kg: 2.1, coins: 58, rarity: 'uncommon', mult: 1 },
  ], 6, 445, 289, 5.4);
  f.phase = 'fight';
  f.fish = { species: SPECIES.find((s) => s.name === 'Emberfin'), kg: 5.6, coins: 96 };
  f.tension = 71; f.distance = 9.8; f.dart = 1;
  f.banner = 'THE BELL TRIPLES ONLY THE FISH ON YOUR LINE';
  f.sub = 'THE BELL TOLLS NOW · Emberfin 5.6 kg darting right — lean A';
  f.hot = true;
}

function presetPanels(kind) {
  g.minutes = 17 * 60 + 24;
  seedLedger([
    { name: 'Verdigris Wrasse', kg: 3.4, coins: 92, rarity: 'rare', mult: 1 },
    { name: 'Oyster Bream', kg: 1.6, coins: 28, rarity: 'common', mult: 1 },
    { name: 'Kelp Bass', kg: 2.7, coins: 41, rarity: 'common', mult: 1 },
    { name: 'Gilded Koi', kg: 3.1, coins: 104, rarity: 'rare', mult: 1 },
  ], 9, 398, 486, 4.6);
  g.speciesSeen = new Set(['Reed Perch', 'Tide Sprat', 'Kelp Bass', 'Chapel Carp', 'Oyster Bream', 'Mangrove Snapper', 'Gilded Koi', 'Young Tarpon', 'Verdigris Wrasse']);
  g.gear = { rod: 1, line: 1, reel: 0, chum: 2 };
  ui.overlay = kind;
  f.phase = 'waiting'; f.bobber = { x: 640, y: HORIZON };
  f.banner = kind === 'shop' ? 'GEAR CHANGES THE CAST' : 'NINE SPECIES STAMPED';
  f.sub = kind === 'shop' ? 'braided line holds +20 tension — the Bell Carp needs it' : 'the Bronze Bell Carp still sleeps at the reef';
}

if (shot === 'cover') presetCover();
else if (shot === 'dusk') presetDusk();
else if (shot === 'shop') presetPanels('shop');
else if (shot === 'guide') presetPanels('guide');
else { f.banner = 'THE LAST CAST AT DROWNED BELL REEF'; f.sub = 'hold SPACE to cast — land fish before the bell tolls ×3'; }

function fishPose() {
  if (!f.fish) return null;
  const sp = f.fish.species;
  const big = sp.rarity === 'legend';
  const len = big ? 396 : 150 + f.fish.kg * 26;
  const x = Math.min(700, 356 + f.distance * 34);
  const leap = f.surge > 0 ? 54 : 18;
  const y = 452 - leap + Math.sin(elapsed * 3.2) * 7;
  return { sp, x, y, len, angle: -0.16 + Math.sin(elapsed * 2.4) * 0.05, mouth: { x: x - len * 0.5, y: y + len * 0.04 } };
}

function render() {
  const spot = SPOTS[ui.spot];
  c.clearRect(0, 0, W, H);
  drawSkySea(c, spot, elapsed);
  drawShadowFish(c, elapsed);
  drawDrownedBell(c, elapsed);
  const fighting = f.phase === 'fight' || f.phase === 'landed';
  const lean = fighting ? Math.min(0.24, f.tension / 420) : 0.03;
  const bend = fighting ? Math.min(1, f.tension / 100) : f.phase === 'charging' ? -f.power / 160 : 0.12;
  const tip = drawPierFisher(c, lean, bend, elapsed);
  if (f.phase === 'waiting' || f.phase === 'bite') {
    const bx = f.bobber.x, bob = Math.sin(elapsed * 4) * 3;
    c.strokeStyle = 'rgba(255,252,240,.9)'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(tip.tipX, tip.tipY);
    c.quadraticCurveTo((tip.tipX + bx) / 2, Math.min(tip.tipY, HORIZON) + 60, bx, HORIZON + bob); c.stroke();
    c.fillStyle = '#c93b2e'; c.beginPath(); c.arc(bx, HORIZON + bob, 9, Math.PI, 0); c.fill();
    c.fillStyle = '#fbf3dd'; c.beginPath(); c.arc(bx, HORIZON + bob, 9, 0, Math.PI); c.fill();
    if (f.phase === 'bite') {
      text(c, '!', bx, HORIZON - 52, 64, '#ffd977', 'center');
      drawSplash(c, bx, HORIZON + 8, 0.8, elapsed);
    }
  }
  if (fighting && f.fish) {
    const pose = fishPose();
    drawSplash(c, pose.x, pose.y + pose.len * 0.24, pose.len / 260, elapsed);
    drawFish(c, pose.sp, pose.x, pose.y, pose.len, pose.angle, -1);
    drawLine(c, tip, pose.mouth, f.tension, 100 + g.gear.line * 20);
    if (f.phase === 'fight') {
      // giant payoff number over the fish, damage-number style
      const { paid } = planPaid(g, f);
      c.font = "700 66px Georgia, 'Times New Roman', serif";
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 9; c.strokeStyle = 'rgba(23,50,62,.92)';
      c.strokeText(`+${paid}c`, pose.x - 30, pose.y - pose.len * 0.38);
      c.fillStyle = '#ffd977'; c.fillText(`+${paid}c`, pose.x - 30, pose.y - pose.len * 0.38);
      c.font = "700 30px Georgia, 'Times New Roman', serif";
      c.lineWidth = 6; c.strokeStyle = 'rgba(251,243,221,.9)';
      c.strokeText(`${f.fish.kg.toFixed(1)} kg`, pose.x + pose.len * 0.22, pose.y + pose.len * 0.17);
      c.fillStyle = '#7a1a10'; c.fillText(`${f.fish.kg.toFixed(1)} kg`, pose.x + pose.len * 0.22, pose.y + pose.len * 0.17);
      drawIntent(c, f, RAIL_X - 328, 232);
    }
    if (f.phase === 'landed') text(c, `+${f.paid} coins`, pose.x, pose.y - pose.len * 0.34, 40, '#ffd977', 'center');
  }
  drawTopBar(c, g, spot);
  if (f.banner) drawBanner(c, f.banner, f.sub, f.hot);
  drawPlan(c, g, f);
  drawRail(c, g, f);
  drawBottom(c, g, ui, f);
  if (ui.overlay) drawOverlay(c, g, ui.overlay);
}

function update(dt) {
  if (shot) return; // screenshots hold the frozen crisis
  elapsed += dt;
  g.minutes += dt * 0.55; // a day in about twenty minutes
  if (g.minutes >= 19 * 60) {
    g.minutes = 19 * 60;
    f.banner = g.dayWorth >= 600 ? 'THE DAY IS WON — LEDGER FULL!' : 'LAST LIGHT — THE LEDGER CLOSES';
    f.sub = `${g.caught} fish counted · day worth ${g.dayWorth} coins · press R for a new day`;
    f.hot = g.dayWorth >= 600;
    return;
  }
  const tolling = g.minutes % 60 < 1;
  if (tolling && !bellWasTolling) sfx.bell();
  bellWasTolling = tolling;
  const holding = keys[' '] || mouseDown;
  if (f.phase === 'charging') {
    f.power = Math.min(100, f.power + dt * 78);
    if (!holding) { releaseCast(g, ui, f, ui.aimX); sfx.cast(); setTimeout(() => sfx.splash(), 260); }
  }
  const before = f.phase;
  tickWaiting(g, ui, f, dt);
  if (before === 'waiting' && f.phase === 'bite') sfx.bite();
  if (f.phase === 'fight') {
    const lean = keys['a'] ? -1 : keys['d'] ? 1 : 0;
    const wasSurge = f.surge > 0;
    const result = tickFight(g, f, dt, holding, lean);
    if (!wasSurge && f.surge > 0) sfx.surge();
    if (result === 'landed') {
      f.paid = landCatch(g, f.fish);
      f.banner = `${f.fish.species.name.toUpperCase()} LANDED — ${f.fish.kg.toFixed(1)} KG!`;
      f.sub = `counted in the ledger · +${f.paid} coins · day worth ${g.dayWorth}`;
      f.hot = false; sfx.landed(); sfx.coin();
    } else if (result === 'snapped') sfx.snap();
  }
  if ((f.phase === 'landed' || f.phase === 'snapped' || f.phase === 'idle') && f.timer > 0) {
    f.timer -= dt;
    if (f.timer <= 0 && f.phase !== 'idle') { f.phase = 'idle'; f.fish = null; f.tension = 0; }
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === ' ') e.preventDefault();
  if (keys[k]) return;
  keys[k] = true;
  if (shot) return;
  if (k === 'escape') ui.overlay = null;
  else if (k === 'b') ui.overlay = ui.overlay === 'shop' ? null : 'shop';
  else if (k === 'l' || k === 'g') ui.overlay = ui.overlay ? null : 'guide';
  else if (k === 'm') sfx.toggleMute();
  else if (k === 'r' && g.minutes >= 19 * 60) location.reload();
  else if (ui.overlay === 'shop' && ['1', '2', '3', '4'].includes(k)) {
    const ids = ['rod', 'line', 'reel', 'chum'];
    if (buyGear(g, ids[Number(k) - 1])) sfx.coin();
  }
  else if (['1', '2', '3', '4'].includes(k) && f.phase === 'idle') ui.spot = Number(k) - 1;
  else if (k === 'w' || k === 's') {
    const i = DEPTHS.indexOf(ui.depth);
    ui.depth = DEPTHS[(i + (k === 's' ? 1 : DEPTHS.length - 1)) % DEPTHS.length];
  }
  else if (k === 'q' || k === 'e') ui.lure = (ui.lure + (k === 'e' ? 1 : LURES.length - 1)) % LURES.length;
  else if (k === ' ') {
    if (f.phase === 'bite') { if (hookFish(g, f)) sfx.hook(); }
    else if (f.phase === 'idle' && !ui.overlay) startCharge(f);
  }
});
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  ui.aimX = (e.clientX - r.left) * (W / r.width);
});
canvas.addEventListener('mousedown', () => {
  mouseDown = true;
  if (shot) return;
  if (f.phase === 'bite') { if (hookFish(g, f)) sfx.hook(); }
  else if (f.phase === 'idle' && !ui.overlay) startCharge(f);
});
addEventListener('mouseup', () => { mouseDown = false; });

if (shot) elapsed = 2.4;
requestAnimationFrame(frame);
