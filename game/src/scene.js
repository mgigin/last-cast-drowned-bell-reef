// The engraved reef: teal water, gold light, hatch lines cut like a woodcut.
// Everything is drawn from code — sky, pier, fisher, the drowned bell below
// the surface and every fish, patterned after its species.

export const W = 1280, H = 800, RAIL_X = 944, HORIZON = 356, DECK_Y = 404;

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}

export function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function hatch(c, x, y, w, n, gap, col, len) {
  c.strokeStyle = col; c.lineWidth = 2; c.beginPath();
  for (let i = 0; i < n; i++) {
    const hx = x + (i * 37) % w, hy = y + Math.floor(i * 37 / w) * gap;
    c.moveTo(hx, hy); c.lineTo(hx + len, hy);
  }
  c.stroke();
}

export function drawSkySea(c, spot, t) {
  c.fillStyle = grad(c, 0, 0, 0, HORIZON, [[0, spot.sky[0]], [0.62, spot.sky[1]], [1, spot.sky[2]]]);
  c.fillRect(0, 0, RAIL_X, HORIZON);
  // gold sun disc with engraved rays
  const sx = 742, sy = 238;
  c.strokeStyle = 'rgba(255,214,110,.55)'; c.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.2;
    c.beginPath();
    c.moveTo(sx + Math.cos(a) * 62, sy + Math.sin(a) * 62);
    c.lineTo(sx + Math.cos(a) * 84, sy + Math.sin(a) * 84);
    c.stroke();
  }
  c.fillStyle = spot.sun;
  c.beginPath(); c.arc(sx, sy, 54, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,240,.85)';
  c.beginPath(); c.arc(sx, sy, 44, 0, Math.PI * 2); c.fill();
  // clouds, flat cream with gold underlines
  c.fillStyle = 'rgba(255,250,232,.92)';
  for (const [cx, cy, s] of [[150, 108, 1], [430, 78, 0.8], [620, 140, 0.65], [300, 176, 0.55]]) {
    c.beginPath();
    c.ellipse(cx, cy, 74 * s, 20 * s, 0, 0, Math.PI * 2);
    c.ellipse(cx + 44 * s, cy + 6 * s, 52 * s, 16 * s, 0, 0, Math.PI * 2);
    c.fill();
  }
  // distant reef rocks and a lighthouse stub
  c.fillStyle = '#175263';
  c.beginPath();
  c.moveTo(0, HORIZON); c.lineTo(210, 318); c.lineTo(360, HORIZON);
  c.moveTo(560, HORIZON); c.lineTo(700, 306); c.lineTo(830, HORIZON);
  c.lineTo(RAIL_X, HORIZON); c.closePath(); c.fill();
  c.fillStyle = '#f4ead2'; c.fillRect(876, 262, 20, 94);
  c.fillStyle = '#c93b2e'; c.fillRect(876, 286, 20, 16); c.fillRect(876, 322, 20, 16);
  c.fillStyle = '#17323e'; c.fillRect(872, 248, 28, 14);
  // birds
  c.strokeStyle = '#17323e'; c.lineWidth = 2.4;
  for (const [bx, by] of [[330, 150], [392, 128], [540, 104]]) {
    c.beginPath(); c.moveTo(bx - 11, by); c.quadraticCurveTo(bx - 3, by - 7, bx, by);
    c.quadraticCurveTo(bx + 3, by - 7, bx + 11, by); c.stroke();
  }
  // sea
  c.fillStyle = grad(c, 0, HORIZON, 0, H, [[0, spot.sea[0]], [1, spot.sea[1]]]);
  c.fillRect(0, HORIZON, RAIL_X, H - HORIZON);
  // light shafts
  c.fillStyle = 'rgba(190,240,220,.13)';
  for (let i = 0; i < 6; i++) {
    const x = 120 + i * 140;
    c.beginPath(); c.moveTo(x, HORIZON); c.lineTo(x + 56, HORIZON);
    c.lineTo(x + 130, H); c.lineTo(x + 30, H); c.closePath(); c.fill();
  }
  hatch(c, 24, HORIZON + 26, RAIL_X - 60, 130, 34, 'rgba(220,250,238,.28)', 30);
  hatch(c, 60, HORIZON + 120, RAIL_X - 120, 90, 44, 'rgba(10,50,66,.35)', 38);
  // sun glitter path
  c.fillStyle = 'rgba(255,214,110,.5)';
  for (let i = 0; i < 26; i++) {
    const gy = HORIZON + 14 + i * 13, gw = 26 + i * 3.4;
    c.fillRect(742 - gw / 2 + Math.sin(t * 2 + i) * 8, gy, gw, 3.4);
  }
  // surface line
  c.strokeStyle = 'rgba(255,250,230,.9)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, HORIZON); c.lineTo(RAIL_X, HORIZON); c.stroke();
}

export function drawDrownedBell(c, t) {
  // the bronze bell asleep on the reef, right of centre under the surface
  const x = 468, y = 572, sway = Math.sin(t * 0.7) * 3;
  c.save(); c.translate(x + sway, y); c.rotate(0.1); c.scale(0.8, 0.8);
  c.fillStyle = 'rgba(8,44,54,.55)';
  c.beginPath(); c.ellipse(6, 96, 118, 20, 0, 0, Math.PI * 2); c.fill();
  const bell = grad(c, -84, -70, 84, 90, [[0, '#e0aa4e'], [0.5, '#a8742a'], [1, '#6e4a16']]);
  c.fillStyle = bell;
  c.beginPath();
  c.moveTo(-30, -78); c.quadraticCurveTo(0, -96, 30, -78);
  c.quadraticCurveTo(58, -30, 66, 44); c.lineTo(88, 82); c.lineTo(-88, 82);
  c.lineTo(-66, 44); c.quadraticCurveTo(-58, -30, -30, -78); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(60,36,8,.65)'; c.lineWidth = 3; c.stroke();
  c.fillStyle = 'rgba(255,230,160,.75)';
  c.fillRect(-84, 66, 168, 9);
  c.fillStyle = '#5c3d10';
  c.beginPath(); c.arc(0, 96, 17, 0, Math.PI * 2); c.fill();
  // verdigris patches and engraved rings
  c.fillStyle = 'rgba(64,160,140,.55)';
  for (const [px, py, r] of [[-38, 6, 20], [30, 34, 15], [8, -38, 12], [-14, 52, 13]]) {
    c.beginPath(); c.ellipse(px, py, r, r * 0.62, 0.4, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = 'rgba(60,36,8,.5)'; c.lineWidth = 2.4;
  for (const ry of [-16, 14, 42]) { c.beginPath(); c.moveTo(-62, ry); c.quadraticCurveTo(0, ry + 12, 62, ry); c.stroke(); }
  c.restore();
  // kelp and reed beds
  c.strokeStyle = 'rgba(46,140,96,.8)'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const kx = 36 + i * 26 + (i % 3) * 9, kh = 120 + (i * 53) % 150;
    c.beginPath(); c.moveTo(kx, H - 64);
    c.quadraticCurveTo(kx + Math.sin(t + i) * 12, H - 64 - kh * 0.6, kx + Math.sin(t * 0.8 + i * 2) * 18, H - 64 - kh);
    c.stroke();
  }
  c.strokeStyle = 'rgba(120,90,40,.75)'; c.lineWidth = 4;
  for (let i = 0; i < 7; i++) {
    const rx = 852 + i * 13;
    c.beginPath(); c.moveTo(rx, H - 64); c.lineTo(rx - 22 - i * 4, 430 + i * 14); c.stroke();
  }
  // seabed
  c.fillStyle = '#8a6b42'; c.fillRect(0, H - 66, RAIL_X, 66);
  c.fillStyle = 'rgba(255,232,180,.5)';
  for (let i = 0; i < 40; i++) c.fillRect((i * 89) % RAIL_X, H - 58 + (i * 29) % 44, 16, 3);
}

export function drawFish(c, sp, x, y, len, angle = 0, flip = 1, alpha = 1) {
  const hgt = len * 0.42;
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(flip, 1); c.globalAlpha = alpha;
  // tail
  c.fillStyle = sp.fin;
  c.beginPath();
  c.moveTo(-len * 0.42, 0); c.lineTo(-len * 0.66, -hgt * 0.62);
  c.quadraticCurveTo(-len * 0.56, 0, -len * 0.66, hgt * 0.62);
  c.closePath(); c.fill();
  // dorsal fin
  c.beginPath();
  c.moveTo(-len * 0.16, -hgt * 0.44); c.quadraticCurveTo(len * 0.04, -hgt * 0.86, len * 0.2, -hgt * 0.4);
  c.quadraticCurveTo(0, -hgt * 0.3, -len * 0.16, -hgt * 0.44); c.fill();
  // body
  const body = grad(c, 0, -hgt / 2, 0, hgt / 2, [[0, sp.body], [0.72, sp.body], [1, sp.belly]]);
  c.fillStyle = body;
  c.beginPath();
  c.moveTo(-len * 0.48, 0);
  c.quadraticCurveTo(-len * 0.1, -hgt * 0.62, len * 0.3, -hgt * 0.34);
  c.quadraticCurveTo(len * 0.52, -hgt * 0.1, len * 0.52, 0);
  c.quadraticCurveTo(len * 0.52, hgt * 0.12, len * 0.3, hgt * 0.36);
  c.quadraticCurveTo(-len * 0.1, hgt * 0.62, -len * 0.48, 0);
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(20,40,46,.45)'; c.lineWidth = Math.max(2, len * 0.012); c.stroke();
  // belly sheen
  c.fillStyle = sp.belly; c.globalAlpha = alpha * 0.75;
  c.beginPath(); c.ellipse(len * 0.08, hgt * 0.24, len * 0.3, hgt * 0.2, 0, 0, Math.PI * 2); c.fill();
  c.globalAlpha = alpha;
  // pattern, clipped to the body
  c.save();
  c.beginPath();
  c.moveTo(-len * 0.48, 0);
  c.quadraticCurveTo(-len * 0.1, -hgt * 0.62, len * 0.3, -hgt * 0.34);
  c.quadraticCurveTo(len * 0.52, -hgt * 0.1, len * 0.52, 0);
  c.quadraticCurveTo(len * 0.52, hgt * 0.12, len * 0.3, hgt * 0.36);
  c.quadraticCurveTo(-len * 0.1, hgt * 0.62, -len * 0.48, 0);
  c.closePath(); c.clip();
  if (sp.pattern === 'stripes') {
    c.fillStyle = 'rgba(24,44,50,.4)';
    for (let i = 0; i < 5; i++) c.fillRect(-len * 0.3 + i * len * 0.15, -hgt / 2, len * 0.055, hgt);
  } else if (sp.pattern === 'spots') {
    c.fillStyle = 'rgba(24,44,50,.45)';
    for (let i = 0; i < 14; i++) {
      c.beginPath();
      c.arc(-len * 0.36 + (i * 47 % 80) / 100 * len, -hgt * 0.3 + (i * 31 % 55) / 100 * hgt, len * 0.028, 0, Math.PI * 2);
      c.fill();
    }
  } else if (sp.pattern === 'scales' || sp.pattern === 'bell') {
    c.strokeStyle = 'rgba(255,240,200,.55)'; c.lineWidth = Math.max(1.6, len * 0.01);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) {
      c.beginPath();
      c.arc(-len * 0.34 + i * len * 0.12 + (r % 2) * len * 0.06, -hgt * 0.3 + r * hgt * 0.2, len * 0.062, 0.15 * Math.PI, 0.85 * Math.PI);
      c.stroke();
    }
    if (sp.pattern === 'bell') {
      // a bell stamped on the flank, verdigris ring around it
      c.strokeStyle = '#2e9e8a'; c.lineWidth = len * 0.02;
      c.beginPath(); c.arc(len * 0.02, 0, len * 0.13, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#7a4d12';
      c.beginPath();
      c.moveTo(len * -0.035, -len * 0.055); c.quadraticCurveTo(len * 0.02, -len * 0.085, len * 0.075, -len * 0.055);
      c.lineTo(len * 0.09, len * 0.045); c.lineTo(len * -0.05, len * 0.045); c.closePath(); c.fill();
      c.beginPath(); c.arc(len * 0.02, len * 0.062, len * 0.018, 0, Math.PI * 2); c.fill();
    }
  }
  c.restore();
  // pectoral fin, gill, eye, mouth
  c.fillStyle = sp.fin;
  c.beginPath();
  c.moveTo(len * 0.14, hgt * 0.1); c.quadraticCurveTo(len * 0.02, hgt * 0.52, -len * 0.08, hgt * 0.44);
  c.quadraticCurveTo(len * 0.04, hgt * 0.16, len * 0.14, hgt * 0.1); c.fill();
  c.strokeStyle = 'rgba(20,40,46,.5)'; c.lineWidth = Math.max(2, len * 0.012);
  c.beginPath(); c.arc(len * 0.3, 0, hgt * 0.34, -1.1, 1.1); c.stroke();
  c.fillStyle = '#12262e';
  c.beginPath(); c.arc(len * 0.4, -hgt * 0.12, Math.max(3, len * 0.026), 0, Math.PI * 2); c.fill();
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(len * 0.41, -hgt * 0.15, Math.max(1.2, len * 0.01), 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#12262e'; c.lineWidth = Math.max(2, len * 0.014);
  c.beginPath(); c.arc(len * 0.5, hgt * 0.06, len * 0.035, 2.6, 4.4); c.stroke();
  c.restore();
}

export function drawPierFisher(c, lean, rodBend, t) {
  // stone-and-timber pier from the left
  c.fillStyle = '#6e4a2a';
  for (const px of [36, 118, 196]) c.fillRect(px, DECK_Y, 20, 240);
  c.fillStyle = '#8a5f36'; c.fillRect(0, DECK_Y - 16, 252, 18);
  c.strokeStyle = 'rgba(60,36,14,.6)'; c.lineWidth = 2;
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(i * 44, DECK_Y - 16); c.lineTo(i * 44, DECK_Y + 2); c.stroke(); }
  // crates, barrel, creel, lantern post
  c.fillStyle = '#a8742a'; c.fillRect(18, DECK_Y - 58, 46, 42);
  c.strokeStyle = '#6e4a16'; c.strokeRect(18, DECK_Y - 58, 46, 42);
  c.beginPath(); c.moveTo(18, DECK_Y - 58); c.lineTo(64, DECK_Y - 16); c.stroke();
  c.fillStyle = '#7a5230';
  c.beginPath(); c.ellipse(92, DECK_Y - 34, 22, 26, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#4a2f16'; c.beginPath(); c.ellipse(92, DECK_Y - 44, 22, 7, 0, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#c9a45c';
  c.beginPath(); c.moveTo(196, DECK_Y - 16); c.lineTo(206, DECK_Y - 46); c.lineTo(240, DECK_Y - 46); c.lineTo(248, DECK_Y - 16); c.closePath(); c.fill();
  c.strokeStyle = '#8a6b2e'; c.stroke();
  c.fillStyle = '#17323e'; c.fillRect(238, DECK_Y - 128, 6, 112);
  c.fillStyle = '#ffd977'; roundRect(c, 228, DECK_Y - 152, 26, 32, 5); c.fill();
  c.strokeStyle = '#17323e'; c.lineWidth = 3; roundRect(c, 228, DECK_Y - 152, 26, 32, 5); c.stroke();
  // fisher, leaning against the fish
  const fx = 158, fy = DECK_Y - 16;
  c.save(); c.translate(fx, fy); c.rotate(-lean);
  c.strokeStyle = '#274b63'; c.lineWidth = 15; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -58); c.lineTo(-14, 0); c.moveTo(2, -58); c.lineTo(20, 0); c.stroke();
  c.fillStyle = '#17323e';
  c.fillRect(-26, -6, 24, 8); c.fillRect(12, -6, 26, 8);
  // oilskin coat, teal with gold trim
  c.fillStyle = '#0f6e6a';
  c.beginPath();
  c.moveTo(-19, -122); c.quadraticCurveTo(2, -134, 21, -120);
  c.lineTo(27, -52); c.quadraticCurveTo(2, -42, -23, -52); c.closePath(); c.fill();
  c.fillStyle = '#e8b64c'; c.fillRect(-23, -62, 50, 7);
  c.fillStyle = '#f2c894';
  c.beginPath(); c.arc(4, -140, 17, 0, Math.PI * 2); c.fill();
  // sou'wester hat
  c.fillStyle = '#e8b64c';
  c.beginPath(); c.ellipse(2, -152, 30, 8, -0.08, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(2, -154, 17, Math.PI, 0); c.fill();
  c.fillStyle = '#8a5a1a'; c.fillRect(-15, -156, 34, 5);
  // beard
  c.fillStyle = '#e8e2d2';
  c.beginPath(); c.ellipse(12, -128, 10, 15, 0.3, 0, Math.PI * 2); c.fill();
  // arms to the rod grip
  c.strokeStyle = '#0f6e6a'; c.lineWidth = 13;
  c.beginPath(); c.moveTo(14, -112); c.lineTo(48, -92); c.moveTo(10, -96); c.lineTo(40, -80); c.stroke();
  c.fillStyle = '#f2c894';
  c.beginPath(); c.arc(50, -91, 8, 0, Math.PI * 2); c.arc(42, -79, 8, 0, Math.PI * 2); c.fill();
  c.restore();
  // bent rod from the grip; returns the tip
  const gripX = fx + 50 - lean * 90, gripY = fy - 91;
  const tipX = gripX + 252, tipY = gripY - 128 + rodBend * 74;
  c.strokeStyle = '#5c3d16'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(gripX - 34, gripY + 22);
  c.quadraticCurveTo(gripX + 150, gripY - 108 + rodBend * 20, tipX, tipY); c.stroke();
  c.strokeStyle = '#e8b64c'; c.lineWidth = 3;
  c.beginPath(); c.arc(gripX + 6, gripY + 12, 13, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#17323e'; c.beginPath(); c.arc(gripX + 6, gripY + 12, 5, 0, Math.PI * 2); c.fill();
  return { tipX, tipY, gripX, gripY };
}

export function drawLine(c, tip, fishMouth, tension, snapAt) {
  const hot = tension / snapAt;
  c.strokeStyle = hot > 0.82 ? '#ff5a3c' : 'rgba(255,252,240,.95)';
  c.lineWidth = hot > 0.82 ? 3.4 : 2.4;
  const sag = Math.max(0, 46 - tension * 0.5);
  c.beginPath(); c.moveTo(tip.tipX, tip.tipY);
  c.quadraticCurveTo((tip.tipX + fishMouth.x) / 2, (tip.tipY + fishMouth.y) / 2 + sag, fishMouth.x, fishMouth.y);
  c.stroke();
  if (hot > 0.82) {
    // strain ticks along the line
    c.strokeStyle = '#ffd977'; c.lineWidth = 3;
    for (let i = 1; i <= 3; i++) {
      const px = tip.tipX + (fishMouth.x - tip.tipX) * i / 4;
      const py = tip.tipY + (fishMouth.y - tip.tipY) * i / 4 + sag * 0.5;
      c.beginPath(); c.moveTo(px - 7, py - 7); c.lineTo(px + 7, py + 7);
      c.moveTo(px + 7, py - 7); c.lineTo(px - 7, py + 7); c.stroke();
    }
  }
}

export function drawSplash(c, x, y, scale, t) {
  c.strokeStyle = 'rgba(255,252,240,.9)'; c.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.ellipse(x, y + i * 7, (44 + i * 34) * scale, (9 + i * 5) * scale, 0, 0, Math.PI * 2);
    c.stroke();
  }
  c.fillStyle = 'rgba(255,252,240,.95)';
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI - Math.PI, r = (30 + (i * 37) % 70) * scale;
    c.beginPath();
    c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.72 + Math.sin(t * 6 + i) * 3, 3.2 * scale, 0, Math.PI * 2);
    c.fill();
  }
}

export function drawShadowFish(c, t) {
  const silhouettes = [
    { x: 330, y: 520, len: 120, sp: 0.9 }, { x: 520, y: 612, len: 92, sp: 1.3 },
    { x: 250, y: 648, len: 76, sp: 1.1 }, { x: 830, y: 540, len: 104, sp: 0.7 },
    { x: 620, y: 500, len: 64, sp: 1.6 },
  ];
  c.fillStyle = 'rgba(8,44,54,.5)';
  for (const f of silhouettes) {
    const x = f.x + Math.sin(t * f.sp) * 26;
    c.save(); c.translate(x, f.y);
    c.beginPath();
    c.moveTo(-f.len / 2, 0); c.quadraticCurveTo(0, -f.len * 0.24, f.len / 2, 0);
    c.quadraticCurveTo(0, f.len * 0.24, -f.len / 2, 0); c.fill();
    c.beginPath();
    c.moveTo(-f.len / 2, 0); c.lineTo(-f.len * 0.72, -f.len * 0.2);
    c.lineTo(-f.len * 0.72, f.len * 0.2); c.closePath(); c.fill();
    c.restore();
  }
  // bubbles
  c.strokeStyle = 'rgba(220,250,238,.55)'; c.lineWidth = 1.8;
  for (let i = 0; i < 18; i++) {
    const bx = 90 + (i * 173) % 820, by = 740 - ((i * 97 + t * 26) % 320);
    c.beginPath(); c.arc(bx, by, 3 + (i % 3) * 2, 0, Math.PI * 2); c.stroke();
  }
}
