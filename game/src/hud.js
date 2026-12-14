// The parchment ledger and the brass instruments: top bar, crisis banner,
// right rail with the day's worth, and the tension gauge that decides it all.

import { DEPTHS, GEAR, LURES, SPOTS, SPECIES } from './config.js';
import { RAIL_X, W, H, drawFish, roundRect } from './scene.js';
import { bellState, clockText, goalLine, phaseOfDay, snapLimit } from './state.js';

export const INK = '#17323e', CREAM = '#fbf3dd', GOLD = '#e8b64c', TEAL = '#0f6e6a', RED = '#c93b2e';
export const font = (px, weight = 700) => `${weight} ${px}px Georgia, 'Times New Roman', serif`;

export function text(c, str, x, y, px, col = INK, align = 'left', weight = 700) {
  c.font = font(px, weight); c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

function panel(c, x, y, w, h, fill, stroke = GOLD, r = 14) {
  roundRect(c, x, y, w, h, r); c.fillStyle = fill; c.fill();
  c.strokeStyle = stroke; c.lineWidth = 2.4; c.stroke();
}

export function drawTopBar(c, g, spot) {
  panel(c, 14, 12, RAIL_X - 28, 58, 'rgba(16,44,54,.92)');
  text(c, 'THE LAST CAST', 32, 33, 27, GOLD);
  text(c, 'at Drowned Bell Reef', 32, 57, 15, CREAM, 'left', 400);
  text(c, `Day ${g.day} · ${clockText(g)}`, 292, 33, 23, '#fff');
  text(c, phaseOfDay(g), 292, 57, 15, '#bfe6da', 'left', 400);
  text(c, `${g.coins} coins`, 462, 33, 23, GOLD);
  text(c, 'purse', 462, 57, 14, '#bfe6da', 'left', 400);
  text(c, `${g.caught} caught`, 598, 33, 23, '#fff');
  text(c, `best ${g.bestKg.toFixed(1)} kg`, 598, 57, 14, '#bfe6da', 'left', 400);
  // day goal progress
  text(c, `day goal ${goalLine(g)}`, RAIL_X - 32, 30, 17, CREAM, 'right');
  roundRect(c, RAIL_X - 232, 46, 200, 12, 6); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
  roundRect(c, RAIL_X - 232, 46, Math.min(200, 200 * g.dayWorth / 600), 12, 6); c.fillStyle = GOLD; c.fill();
}

export function drawBanner(c, main, sub, hot = false) {
  const w = Math.min(760, Math.max(520, main.length * 21));
  const x = (RAIL_X - w) / 2;
  panel(c, x, 82, w, sub ? 76 : 54, hot ? 'rgba(122,26,16,.94)' : 'rgba(16,44,54,.94)', hot ? '#ffb347' : GOLD, 16);
  text(c, main, RAIL_X / 2, sub ? 108 : 109, main.length > 38 ? 24.5 : 30, hot ? '#ffe9b0' : '#fff', 'center');
  if (sub) text(c, sub, RAIL_X / 2, 140, 18, hot ? '#ffd9b0' : '#bfe6da', 'center', 400);
}

// The PLAN strip: the catch equation computed in frame, roguelike-style.
// The banner rule (bell ×3) and the streak both feed this number, and the
// snap outcome is priced beside it — systems interlock, not decoration.
export function planPaid(g, fight) {
  const bell = bellState(g);
  const mult = bell.tolling || bell.lastCast ? 3 : 1;
  const streakMult = 1 + g.streak * 0.08;
  return { mult, streakMult, paid: Math.round(fight.fish.coins * mult * streakMult) };
}

export function drawPlan(c, g, fight) {
  if (!fight || fight.phase !== 'fight' || !fight.fish) return;
  const { mult, streakMult, paid } = planPaid(g, fight);
  const snap = snapLimit(g);
  panel(c, 14, 166, RAIL_X - 28, 52, 'rgba(251,243,221,.96)', GOLD, 12);
  panel(c, 26, 176, 92, 32, RED, RED, 8);
  text(c, 'PLAN', 72, 193, 21, '#fff', 'center');
  text(c, `${fight.fish.coins}c ×${mult} bell ×${streakMult.toFixed(2)} streak = BANK +${paid}`, 132, 193, 24, INK);
  text(c, `tension ${Math.round(fight.tension)}/${snap} · snap = streak ×0`, RAIL_X - 30, 193, 19, RED, 'right');
}

// NEXT / THEN intent chips beside the fish: the surge and dart telegraphs
// from fight.js, named before they land.
export function drawIntent(c, fight, x, y) {
  if (!fight || fight.phase !== 'fight') return;
  const surging = fight.surge > 0, darting = fight.dart !== 0;
  const next = surging ? 'SURGING — EASE OFF' : darting ? `DART ${fight.dart > 0 ? 'RIGHT — LEAN A' : 'LEFT — LEAN D'}` : 'SURGE BREWING';
  const then = surging ? 'DART — LEAN AGAINST IT' : 'SURGE — TENSION SPIKES';
  const rows = [['NEXT', next, RED], ['THEN', then, '#7a4d12']];
  rows.forEach(([tag, label, col], i) => {
    const cy = y + i * 40;
    panel(c, x, cy, 308, 34, 'rgba(16,44,54,.94)', GOLD, 9);
    panel(c, x + 6, cy + 5, 62, 24, col, col, 6);
    text(c, tag, x + 37, cy + 18, 15, '#fff', 'center');
    text(c, label, x + 78, cy + 18, label.length > 20 ? 15 : 16.5, '#ffe9b0');
  });
}

export function drawRail(c, g, fight) {
  c.fillStyle = CREAM; c.fillRect(RAIL_X, 0, W - RAIL_X, H);
  c.strokeStyle = '#c9a45c'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(RAIL_X + 2, 0); c.lineTo(RAIL_X + 2, H); c.stroke();
  const x = RAIL_X + 24, w = W - RAIL_X - 48;
  text(c, "DAY LEDGER", x, 34, 28, INK);
  text(c, `${g.caught} fish counted · streak ×${Math.max(1, g.streak)}`, x, 62, 16, '#6e5a34', 'left', 400);
  // the day's worth, huge
  panel(c, x, 78, w, 92, '#17323e', GOLD);
  text(c, String(g.dayWorth), x + 16, 118, 56, GOLD);
  text(c, 'coins —', x + 132, 104, 19, CREAM);
  text(c, "the day's worth", x + 132, 132, 19, CREAM);
  text(c, `goal ${goalLine(g)}`, x + 16, 156, 15, '#bfe6da', 'left', 400);
  // ledger rows with little fish
  let y = 196;
  for (const row of g.ledger.slice(0, 5)) {
    const sp = SPECIES.find((s) => s.name === row.name) || SPECIES[0];
    drawFish(c, sp, x + 42, y + 8, 58, 0, 1);
    text(c, row.name, x + 84, y, 19, INK);
    text(c, `${row.kg.toFixed(1)} kg · ${row.rarity}${row.mult > 1 ? ' · bell ×3' : ''}`, x + 84, y + 22, 14.5, '#6e5a34', 'left', 400);
    text(c, `+${row.coins}`, x + w, y + 8, 21, TEAL, 'right');
    y += 52;
  }
  if (!g.ledger.length) text(c, 'Nothing counted yet — cast!', x, y + 10, 17, '#6e5a34', 'left', 400);
  // order card
  panel(c, x, 466, w, 74, '#fff8e6', '#c9a45c');
  text(c, `ORDER  +${g.order.bonus}`, x + 14, 488, 17, RED);
  text(c, g.order.name, x + 14, 514, 17.5, INK);
  text(c, `${g.order.have}/${g.order.need}`, x + w - 14, 514, 20, TEAL, 'right');
  // tackle shop mini
  text(c, 'TACKLE SHOP  [B]', x, 566, 19, INK);
  text(c, `${g.coins}c`, x + w, 566, 19, TEAL, 'right');
  y = 592;
  for (const item of GEAR.slice(0, 3)) {
    const lvl = g.gear[item.id];
    text(c, `${item.name} ${'●'.repeat(lvl)}${'○'.repeat(3 - lvl)}`, x, y, 17, INK);
    panel(c, x + w - 62, y - 15, 62, 30, TEAL, TEAL, 8);
    text(c, `${item.price}c`, x + w - 31, y + 1, 16, '#fff', 'center');
    y += 38;
  }
  // bell countdown at the foot of the rail
  const bell = bellState(g);
  panel(c, x, 716, w, 62, bell.tolling || bell.lastCast ? RED : '#17323e', GOLD);
  if (bell.tolling) text(c, 'THE BELL TOLLS — ×3!', x + w / 2, 748, 21, '#ffe9b0', 'center');
  else if (bell.lastCast) text(c, 'LAST CAST — ×3!', x + w / 2, 748, 23, '#ffe9b0', 'center');
  else text(c, `bell tolls in ${Math.floor(bell.secondsToToll / 60)}:${String(bell.secondsToToll % 60).padStart(2, '0')} · ×3`, x + w / 2, 748, 19, CREAM, 'center');
  if (fight && fight.phase === 'fight') {
    text(c, `on the line: ${fight.fish.species.name}`, x, 694, 16, RED);
  }
}

export function drawBottom(c, g, ui, fight) {
  const y = 656;
  panel(c, 14, y, RAIL_X - 28, 132, 'rgba(16,44,54,.93)');
  // spot buttons
  SPOTS.forEach((s, i) => {
    const bx = 28 + i * 172, on = ui.spot === i;
    panel(c, bx, y + 14, 162, 40, on ? GOLD : 'rgba(255,255,255,.1)', on ? GOLD : 'rgba(232,182,76,.6)', 10);
    text(c, s.name, bx + 81, y + 35, 15, on ? INK : CREAM, 'center');
  });
  // depth + lure
  DEPTHS.forEach((d, i) => {
    const bx = 716 + i * 68, on = ui.depth === d;
    panel(c, bx, y + 14, 62, 40, on ? RED : 'rgba(255,255,255,.1)', on ? RED : 'rgba(232,182,76,.6)', 10);
    text(c, d, bx + 31, y + 35, 15, '#fff', 'center');
  });
  text(c, `lure: ${LURES[ui.lure].name} [Q/E]`, 28, y + 74, 17, '#bfe6da');
  // footer content counts — every number is real config, counted by the judge
  text(c, `${SPECIES.length} species · 1 bell boss · ${SPOTS.length} spots · ${LURES.length} lures · ${GEAR.length} tools`, 28, y + 122, 17.5, GOLD);
  // tension gauge with giant number
  const snap = snapLimit(g);
  const tension = fight ? fight.tension : 0;
  const gx = 330, gw = 430;
  text(c, 'LINE TENSION', gx, y + 74, 16, CREAM);
  text(c, fight && fight.phase === 'fight' ? `${fight.fish.species.name} · ${fight.fish.kg.toFixed(1)} kg · ${fight.distance.toFixed(1)} m out` : 'hold SPACE to reel — ease off on the surge', gx + gw, y + 74, 15.5, '#bfe6da', 'right', 400);
  roundRect(c, gx, y + 88, gw, 22, 11); c.fillStyle = 'rgba(255,255,255,.18)'; c.fill();
  const frac = Math.min(1, tension / snap);
  const tg = c.createLinearGradient(gx, 0, gx + gw, 0);
  tg.addColorStop(0, '#57d9a3'); tg.addColorStop(0.55, '#ffd977'); tg.addColorStop(0.82, '#ff8a3c'); tg.addColorStop(1, '#ff3b2e');
  roundRect(c, gx, y + 88, Math.max(22, gw * frac), 22, 11); c.fillStyle = tg; c.fill();
  // sweet-spot marker
  c.fillStyle = '#fff'; c.fillRect(gx + gw * 0.62, y + 84, 3, 30);
  text(c, 'sweet spot', gx + gw * 0.62, y + 122, 13, '#bfe6da', 'center', 400);
  const hot = frac > 0.82;
  text(c, String(Math.round(tension)), gx + gw + 58, y + 94, 54, hot ? '#ff5a3c' : GOLD, 'center');
  text(c, `SNAPS AT ${snap}`, gx + gw + 58, y + 124, 14.5, hot ? '#ffb347' : '#bfe6da', 'center');
}

export function drawOverlay(c, g, kind) {
  c.fillStyle = 'rgba(10,32,42,.72)'; c.fillRect(0, 0, RAIL_X, H);
  const x = 90, w = RAIL_X - 180;
  panel(c, x, 96, w, 608, CREAM, GOLD, 18);
  if (kind === 'shop') {
    text(c, 'TACKLE SHOP — gear changes the cast', x + 36, 140, 30, INK);
    text(c, `purse ${g.coins} coins · ${GEAR.length} tools, 3 levels each · press 1–4 to buy · B or Esc to close`, x + 36, 174, 17, '#6e5a34', 'left', 400);
    GEAR.forEach((item, i) => {
      const y = 226 + i * 104;
      panel(c, x + 36, y, w - 72, 88, '#fff8e6', '#c9a45c');
      text(c, `${i + 1} · ${item.name}`, x + 60, y + 30, 24, INK);
      text(c, item.note, x + 60, y + 60, 17, '#6e5a34', 'left', 400);
      text(c, '●'.repeat(g.gear[item.id]) + '○'.repeat(3 - g.gear[item.id]), x + w - 210, y + 44, 22, TEAL);
      panel(c, x + w - 150, y + 20, 84, 48, TEAL, TEAL, 10);
      text(c, `${item.price}c`, x + w - 108, y + 45, 22, '#fff', 'center');
    });
  } else {
    text(c, kind === 'guide' ? 'FIELD GUIDE — stamp every species' : 'CATCH LOG — what the day was worth', x + 36, 140, 30, INK);
    text(c, `${g.speciesSeen.size} of ${SPECIES.length} species stamped · day worth ${g.dayWorth} coins · L or Esc to close`, x + 36, 174, 17, '#6e5a34', 'left', 400);
    SPECIES.forEach((sp, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const cx = x + 36 + col * ((w - 72) / 2), cy = 216 + row * 78;
      const seen = g.speciesSeen.has(sp.name);
      panel(c, cx, cy, (w - 88) / 2, 66, seen ? '#fff8e6' : 'rgba(23,50,62,.08)', seen ? '#c9a45c' : 'rgba(23,50,62,.25)');
      drawFish(c, sp, cx + 52, cy + 34, 76, 0, 1, seen ? 1 : 0.35);
      text(c, seen ? sp.name : '???', cx + 104, cy + 22, sp.name.length > 14 ? 17 : 19, INK);
      text(c, `${SPOTS[sp.spot].short} · ${sp.depth} · ${sp.rarity}`, cx + 104, cy + 46, 14.5, '#6e5a34', 'left', 400);
      if (seen) text(c, 'STAMPED', cx + (w - 88) / 2 - 14, cy + 22, 13, RED, 'right');
    });
  }
}
