// Shared procedural stadium dressing: time of day, sky, crowd, walls,
// scoreboard frames and light towers. Everything here draws into an
// arbitrary 2D context so both views can pre-render their backdrops.

// Deterministic pseudo-random so the crowd never flickers between rebuilds.
export function hash(x, y, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** 0 = afternoon, 1 = golden hour, 2 = night under the lights. Progresses with the game. */
export function timeOfDay(match) {
  if (!match) return 0;
  const p = (match.inning - 1 + match.half * 0.5) / Math.max(1, match.innings);
  return p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
}

export const SKY = [
  { top: [38, 92, 200], mid: [120, 178, 240], low: [190, 222, 250], sun: [255, 250, 220], cloud: [255, 255, 255], cloudShade: [205, 220, 240] },
  { top: [60, 50, 130], mid: [230, 120, 90], low: [255, 200, 110], sun: [255, 230, 150], cloud: [255, 205, 170], cloudShade: [200, 120, 120] },
  { top: [6, 8, 30], mid: [16, 24, 70], low: [40, 50, 100], sun: null, cloud: [60, 70, 110], cloudShade: [40, 48, 80] },
];

export function rgbA(c, a = 1) { return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }
export function dim(c, k) { return [Math.round(c[0] * k), Math.round(c[1] * k), Math.round(c[2] * k)]; }

/** Multiplier applied to painted surfaces (grass, dirt, walls) for each time of day. */
export function lightLevel(tod) { return tod === 0 ? 1 : tod === 1 ? 0.92 : 0.78; }
/** Warm/cool tint overlay for each time of day (drawn over everything with low alpha). */
export function tintFor(tod) { return tod === 0 ? null : tod === 1 ? 'rgba(255,150,70,0.13)' : 'rgba(10,18,70,0.30)'; }

export function drawSky(g, w, h, tod, sunX = 250, sunY = 30) {
  const s = SKY[tod];
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, rgbA(s.top)); grad.addColorStop(0.55, rgbA(s.mid)); grad.addColorStop(1, rgbA(s.low));
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  if (tod === 2) {
    // stars
    for (let i = 0; i < 70; i++) {
      const x = Math.floor(hash(i, 1) * w), y = Math.floor(hash(i, 2) * h * 0.8);
      g.fillStyle = hash(i, 3) > 0.7 ? '#fff' : '#9aa6d8'; g.fillRect(x, y, 1, 1);
    }
    // moon
    g.fillStyle = '#f2f0d8'; g.beginPath(); g.arc(sunX, sunY, 7, 0, Math.PI * 2); g.fill();
    g.fillStyle = rgbA(s.top); g.beginPath(); g.arc(sunX + 4, sunY - 3, 6, 0, Math.PI * 2); g.fill();
  } else {
    // sun with glare rings
    for (let r = 14; r >= 5; r -= 3) { g.fillStyle = rgbA(s.sun, r === 5 ? 1 : 0.18); g.beginPath(); g.arc(sunX, sunY, r, 0, Math.PI * 2); g.fill(); }
  }
}

export function drawCloud(g, x, y, w, tod, scale = 1) {
  const s = SKY[tod];
  const puffs = [[0, 0, w * 0.5], [w * 0.35, -4 * scale, w * 0.45], [w * 0.7, 1, w * 0.4]];
  for (const [px, py, pw] of puffs) {
    g.fillStyle = rgbA(s.cloudShade); g.fillRect(x + px, y + py + 3 * scale, pw, 3 * scale);
    g.fillStyle = rgbA(s.cloud); g.fillRect(x + px, y + py, pw, 4 * scale); g.fillRect(x + px + 2 * scale, y + py - 2 * scale, pw - 4 * scale, 2 * scale);
  }
}

const SHIRTS = [[220, 60, 60], [60, 110, 220], [240, 210, 70], [80, 180, 90], [240, 240, 240], [40, 40, 50], [230, 140, 60], [170, 90, 200], [250, 250, 250], [120, 200, 220]];
const SKINS = [[245, 210, 170], [220, 170, 120], [160, 110, 70], [255, 225, 195], [120, 80, 50]];

/**
 * Crowd block: rows of seated fans with seat backs, section aisles and the
 * occasional team-colour pocket. `home`/`away` are RGB triples.
 */
export function drawCrowd(g, x, y, w, h, { tod = 0, home = null, away = null, seed = 1, rowH = 4, density = 0.9 } = {}) {
  const k = tod === 2 ? 0.62 : tod === 1 ? 0.9 : 1;
  g.fillStyle = rgbA(dim([70, 74, 96], k)); g.fillRect(x, y, w, h);
  for (let ry = y; ry < y + h; ry += rowH) {
    // seat back strip
    g.fillStyle = rgbA(dim([54, 58, 80], k)); g.fillRect(x, ry + rowH - 1, w, 1);
    const off = ((ry / rowH) | 0) % 2 ? 1 : 0;
    for (let cx = x + off; cx < x + w - 1; cx += 3) {
      const r = hash(cx, ry, seed);
      if (r > density) continue;
      const pocket = home && hash(cx >> 4, ry >> 3, seed + 7) > 0.78 ? home : away && hash(cx >> 4, ry >> 3, seed + 9) > 0.82 ? away : null;
      const shirt = pocket && hash(cx, ry, seed + 3) > 0.35 ? pocket : SHIRTS[Math.floor(hash(cx, ry, seed + 1) * SHIRTS.length)];
      const skin = SKINS[Math.floor(hash(cx, ry, seed + 2) * SKINS.length)];
      g.fillStyle = rgbA(dim(shirt, k)); g.fillRect(cx, ry + 1, 2, rowH - 2);
      g.fillStyle = rgbA(dim(skin, k)); g.fillRect(cx, ry, 2, 1);
      if (hash(cx, ry, seed + 4) > 0.9) { g.fillStyle = rgbA(dim([255, 255, 255], k)); g.fillRect(cx, ry + 1, 1, 1); } // sign / raised hand
    }
  }
  // aisles
  for (let ax = x + 24; ax < x + w - 8; ax += 48) { g.fillStyle = rgbA(dim([92, 96, 120], k)); g.fillRect(ax, y, 2, h); }
}

/** Padded outfield / backstop wall band with seams, a yellow cap line and shadow. */
export function drawWall(g, x, y, w, h, tod, color = [36, 100, 56]) {
  const k = lightLevel(tod);
  g.fillStyle = rgbA(dim(color, k)); g.fillRect(x, y, w, h);
  g.fillStyle = rgbA(dim(color, k * 1.25)); g.fillRect(x, y, w, 1);
  g.fillStyle = rgbA(dim(color, k * 0.72)); g.fillRect(x, y + h - 2, w, 2);
  for (let sx = x + 12; sx < x + w; sx += 24) { g.fillStyle = rgbA(dim(color, k * 0.8)); g.fillRect(sx, y + 1, 1, h - 3); }
  g.fillStyle = rgbA(dim([250, 220, 70], Math.max(0.85, k))); g.fillRect(x, y - 1, w, 2);
}

/** Advertising / sponsor boards along a wall, drawn with the game's own bitmap font by the caller. */
export const BOARDS = [
  { text: 'BALL PARK', bg: [20, 40, 90], fg: '#ffd84a' },
  { text: 'KANTO', bg: [160, 30, 40], fg: '#fff' },
  { text: 'SLUGFEST', bg: [240, 200, 60], fg: '#222' },
  { text: 'PLAY BALL', bg: [30, 120, 70], fg: '#fff' },
  { text: 'HR ZONE', bg: [120, 50, 160], fg: '#ffe' },
];

/** Light tower: lattice mast with a bank of lamps; glows when lit. */
export function drawLightTower(g, x, top, height, lit, bankW = 22) {
  g.fillStyle = lit ? '#4b5068' : '#30344a';
  g.fillRect(x - 1, top + 6, 3, height - 6);
  for (let yy = top + 10; yy < top + height; yy += 6) { g.fillRect(x - 3, yy, 7, 1); }
  // bank
  g.fillStyle = '#20232f'; g.fillRect(x - bankW / 2, top, bankW, 7);
  for (let i = 0; i < bankW / 4 - 1; i++) {
    g.fillStyle = lit ? (i % 2 ? '#fff8d0' : '#ffe9a0') : '#7a7f96';
    g.fillRect(x - bankW / 2 + 2 + i * 4, top + 2, 2, 3);
  }
  if (lit) {
    const grad = g.createRadialGradient(x, top + 4, 2, x, top + 4, bankW * 1.4);
    grad.addColorStop(0, 'rgba(255,245,200,0.55)'); grad.addColorStop(1, 'rgba(255,245,200,0)');
    g.fillStyle = grad; g.fillRect(x - bankW * 1.5, top - bankW, bankW * 3, bankW * 2.4);
  }
}

/** Dark LED scoreboard frame; the live numbers are drawn each frame by the view. */
export function drawBoardFrame(g, x, y, w, h) {
  g.fillStyle = '#0c0e18'; g.fillRect(x - 2, y - 2, w + 4, h + 4);
  g.fillStyle = '#3c4260'; g.fillRect(x - 1, y - 1, w + 2, 1); g.fillRect(x - 1, y - 1, 1, h + 2);
  g.fillStyle = '#060710'; g.fillRect(x, y, w, h);
  // LED dot texture
  for (let yy = y + 1; yy < y + h; yy += 2) for (let xx = x + 1; xx < x + w; xx += 2) { g.fillStyle = 'rgba(40,46,70,0.6)'; g.fillRect(xx, yy, 1, 1); }
}

/** Dithered dirt fill of the current path on g (call after g.clip()). */
export function dirtTexture(g, x, y, w, h, tod, base = [196, 148, 96]) {
  const k = lightLevel(tod);
  g.fillStyle = rgbA(dim(base, k)); g.fillRect(x, y, w, h);
  const dark = rgbA(dim(base, k * 0.9)), light = rgbA(dim(base, k * 1.08));
  for (let yy = y; yy < y + h; yy += 2) for (let xx = x + ((yy >> 1) & 1); xx < x + w; xx += 3) {
    const r = hash(xx, yy, 5);
    if (r > 0.82) { g.fillStyle = dark; g.fillRect(xx, yy, 1, 1); }
    else if (r < 0.08) { g.fillStyle = light; g.fillRect(xx, yy, 1, 1); }
  }
}

export const GRASS = { a: [62, 150, 66], b: [74, 168, 76] };
