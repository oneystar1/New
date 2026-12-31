// Low-level drawing helpers for the 320x240 pixel canvas.
import { assets } from './assets.js';

export const W = 320, H = 240;
export let ctx = null;

export function setContext(c) { ctx = c; ctx.imageSmoothingEnabled = false; }

export function rgb(c, a) { return a === undefined ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`; }
export function shadeRgb(c, k) { return `rgb(${Math.round(c[0] * k)},${Math.round(c[1] * k)},${Math.round(c[2] * k)})`; }
export function mix(a, b, t) { return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)]; }

export function clear(color = '#000') {
  ctx.fillStyle = color; ctx.fillRect(0, 0, W, H);
}

export function rect(x, y, w, h, color) {
  ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function strokeRect(x, y, w, h, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 1;
  ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w) - 1, Math.round(h) - 1);
}

export function ellipse(x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

/** Soft drop shadow under a sprite standing at (x, y). */
export function shadow(x, y, rx = 7, ry = 2.5, alpha = 0.32) {
  ctx.globalAlpha = alpha; ellipse(Math.round(x), Math.round(y), rx, ry, '#06180a'); ctx.globalAlpha = 1;
}

export function line(x0, y0, x1, y1, color, width = 1) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
}

/** Draw a sprite from misc.png by name. */
export function misc(name, x, y, scale = 1, flip = false) {
  const m = assets.meta.misc[name];
  if (!m) throw new Error('unknown misc sprite ' + name);
  drawSub(assets.misc, m.x, m.y, m.w, m.h, x, y, scale, flip);
  return m;
}

/** Draw a misc sprite centred on (x, y). */
export function miscC(name, x, y, scale = 1, flip = false) {
  const m = assets.meta.misc[name];
  if (!m) throw new Error('unknown misc sprite ' + name);
  drawSub(assets.misc, m.x, m.y, m.w, m.h, x - m.w * scale / 2, y - m.h * scale / 2, scale, flip);
  return m;
}

export function miscSize(name) { return assets.meta.misc[name]; }

export function drawSub(img, sx, sy, sw, sh, x, y, scale = 1, flip = false) {
  const dw = sw * scale, dh = sh * scale;
  x = Math.round(x); y = Math.round(y);
  if (flip) {
    ctx.save();
    ctx.translate(x + dw, y);
    ctx.scale(-1, 1);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
    ctx.restore();
  } else {
    ctx.drawImage(img, sx, sy, sw, sh, x, y, dw, dh);
  }
}

/**
 * Draw a composite player frame with its feet-centre at (x, y).
 * `flip` mirrors (side frames face left by default).
 */
export function player(comp, frameName, x, y, scale = 1, flip = false) {
  const fr = comp.frames[frameName] || comp.frames.idle_front;
  const dw = fr.w * scale, dh = fr.h * scale;
  drawSub(fr.img, 0, 0, fr.w, fr.h, x - dw / 2, y - dh + scale, scale, flip);
}

/** Draw just the head (for HUD portraits). */
export function head(species, x, y, scale = 1) {
  const h = assets.meta.heads;
  const info = h.heads[species];
  const sx = (info.index % h.cols) * h.size, sy = Math.floor(info.index / h.cols) * h.size;
  drawSub(assets.heads, sx, sy, h.size, h.size, x, y, scale);
}

/** Head portrait inside a bevelled, team-coloured frame. */
export function portrait(species, x, y, color, scale = 1) {
  const s = 16 * scale + 4;
  rect(x, y, s, s, '#0a0a14');
  rect(x + 1, y + 1, s - 2, s - 2, rgb(color));
  rect(x + 2, y + 2, s - 4, s - 4, '#1c2238');
  head(species, x + 2, y + 2, scale);
  rect(x + 1, y + s - 2, s - 2, 1, shadeRgb(color, 0.6));
  rect(x + s - 2, y + 1, 1, s - 2, shadeRgb(color, 0.6));
}

// ---------------------------------------------------------------- text
const fontCache = new Map();
function fontTinted(img, color) {
  const key = (img === assets.bigfont ? 'B' : 'S') + color;
  if (fontCache.has(key)) return fontCache.get(key);
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const fc = c.getContext('2d');
  fc.drawImage(img, 0, 0);
  fc.globalCompositeOperation = 'source-in';
  fc.fillStyle = color;
  fc.fillRect(0, 0, c.width, c.height);
  fontCache.set(key, c);
  return c;
}

function fontFor(font) { return font === 'big' ? { img: assets.bigfont, f: assets.meta.bigfont } : { img: assets.font, f: assets.meta.font }; }

/**
 * Draw bitmap text. align: 'left' | 'center' | 'right'.
 * font: 'small' (5x7) or 'big' (7x8 bold). outline draws a 1px ring; shadow a drop shadow.
 */
export function text(str, x, y, { color = '#fff', scale = 1, align = 'left', shadow = null, font = 'small', outline = null } = {}) {
  const { img, f } = fontFor(font);
  str = String(str).toUpperCase();
  const width = str.length * f.stride * scale - scale;
  if (align === 'center') x -= Math.round(width / 2);
  else if (align === 'right') x -= width;
  if (outline) {
    const oc = fontTinted(img, outline);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) drawString(oc, f, str, x + dx * scale, y + dy * scale, scale);
  }
  if (shadow) {
    const sc = fontTinted(img, shadow);
    drawString(sc, f, str, x + scale, y + scale, scale);
    if (outline) { drawString(sc, f, str, x + 2 * scale, y + 2 * scale, scale); }
  }
  drawString(fontTinted(img, color), f, str, x, y, scale);
  return width;
}

function drawString(img, f, str, x, y, scale) {
  for (let i = 0; i < str.length; i++) {
    const idx = f.chars.indexOf(str[i]);
    if (idx < 0) continue;
    ctx.drawImage(img, idx * f.stride, 0, f.w, f.h, Math.round(x + i * f.stride * scale), Math.round(y), f.w * scale, f.h * scale);
  }
}

export function textWidth(str, scale = 1, font = 'small') { const f = fontFor(font).f; return String(str).length * f.stride * scale - scale; }

/** Bordered panel. */
export function panel(x, y, w, h, fill = 'rgba(10,10,30,0.85)', border = '#fff') {
  rect(x, y, w, h, fill);
  strokeRect(x, y, w, h, border);
}

/** Bevelled scoreboard-style panel: dark body, light top-left edge, dark bottom-right edge. */
export function bevel(x, y, w, h, fill = '#141a2c', light = '#4a5478', dark = '#05070e') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  rect(x, y, w, h, dark);
  rect(x, y, w - 1, h - 1, light);
  rect(x + 1, y + 1, w - 2, h - 2, fill);
}

/** Team-coloured header tab. */
export function tab(x, y, w, h, color) {
  rect(x, y, w, h, rgb(color));
  rect(x, y, w, 1, 'rgba(255,255,255,0.35)');
  rect(x, y + h - 1, w, 1, 'rgba(0,0,0,0.35)');
}

/** Small round indicator light. */
export function bulb(x, y, on, onColor, r = 2) {
  ellipse(x, y, r, r, on ? onColor : '#2a2d3a');
  if (on) { ctx.globalAlpha = 0.6; ellipse(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.4, '#fff'); ctx.globalAlpha = 1; }
}
