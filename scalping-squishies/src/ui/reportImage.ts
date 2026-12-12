import type { WeeklyReport } from '../engine/sim';
import { formatCash, formatNumber } from '../engine/math';

/**
 * Draws the weekly Scalper's Report as a 1080x1080 PNG for the share sheet.
 * Pure canvas, no fonts loaded: system sans and emoji only. Resolves null
 * where canvas is unavailable (tests, very old WebViews).
 */
export async function renderReportImage(r: WeeklyReport, notation: 'short' | 'scientific' = 'short', iconUrl = './icons/icon-192.png'): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;
  const W = 1080;
  const c = document.createElement('canvas');
  c.width = W; c.height = W;
  const g = c.getContext('2d');
  if (!g) return null;

  const bg = g.createLinearGradient(0, 0, W, W);
  bg.addColorStop(0, '#2a1a4e'); bg.addColorStop(1, '#140a28');
  g.fillStyle = bg; g.fillRect(0, 0, W, W);
  // soft blobs
  for (const [x, y, rad, col] of [[160, 180, 260, 'rgba(255,154,214,0.12)'], [900, 260, 220, 'rgba(124,242,154,0.10)'], [760, 900, 300, 'rgba(255,209,102,0.08)']] as [number, number, number, string][]) {
    g.fillStyle = col; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }

  const font = (px: number, weight = 700) => `${weight} ${px}px -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;
  const icon = await loadImage(iconUrl).catch(() => null);
  if (icon) { roundImage(g, icon, 72, 64, 96, 22); }
  g.fillStyle = '#f3eefc'; g.font = font(38, 800); g.textBaseline = 'middle';
  g.fillText('Camp the Line', icon ? 192 : 72, 112);
  g.fillStyle = '#b9aed8'; g.font = font(28, 600);
  g.fillText("Scalper's Report · last 7 days", icon ? 192 : 72, 156);

  // verdict
  g.fillStyle = '#ff9ad6'; g.textBaseline = 'alphabetic';
  const vf = fitVerdict((px) => { g.font = font(px, 800); return g.measureText(r.verdict).width; }, W - 144);
  g.font = font(vf.px, 800);
  const vLines = wrapText(g, r.verdict, 72, 290, W - 144, vf.lh, 2);
  if (r.best) { g.fillStyle = '#ffd166'; g.font = font(28, 700); g.fillText('🏆 ' + r.best, 72, bestLineY(290, vLines, vf.lh)); }

  // tiles
  const tiles: [string, string][] = [
    [formatNumber(r.restocks), 'restocks'], [formatNumber(r.grabbed), 'units grabbed'], [formatNumber(r.flips), 'flips'],
    [formatCash(r.bestHaul, notation), 'best haul'], [formatNumber(r.pulls), 'pulls'], ['💠 ' + formatNumber(r.clout), 'Clout earned'],
  ];
  const cols = 3, tw = (W - 144 - 2 * 24) / cols, th = 200, top = 430;
  const keys: (keyof NonNullable<WeeklyReport['prev']>)[] = ['restocks', 'grabbed', 'flips', 'bestHaul', 'pulls', 'clout'];
  tiles.forEach(([v, l], i) => {
    const x = 72 + (i % cols) * (tw + 24), y = top + Math.floor(i / cols) * (th + 24);
    g.fillStyle = 'rgba(255,255,255,0.07)'; roundRect(g, x, y, tw, th, 28); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#ffffff'; g.font = font(v.length > 7 ? 48 : 60, 800); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(v, x + tw / 2, y + 86);
    g.fillStyle = '#b9aed8'; g.font = font(26, 600);
    const arrow = r.prev && r[keys[i]] !== r.prev[keys[i]] ? (r[keys[i]] > r.prev[keys[i]] ? '▲' : '▼') : '';
    const lw = g.measureText(l).width, aw = arrow ? 30 : 0;
    g.fillText(l, x + tw / 2 - aw / 2, y + 150);
    if (arrow) { g.fillStyle = arrow === '▲' ? '#7cf29a' : '#ff6b81'; g.font = font(22, 800); g.fillText(arrow, x + tw / 2 + lw / 2 + 6, y + 149); }
    g.textAlign = 'left';
  });

  // Day-of-week dots, oldest to today
  r.activeDots.forEach((on, i) => {
    const cx = 72 + 26 + i * 60, cy = 920;
    g.fillStyle = on ? '#7cf29a' : 'rgba(255,255,255,0.10)';
    g.beginPath(); g.arc(cx, cy, 24, 0, Math.PI * 2); g.fill();
    g.fillStyle = on ? '#1a1030' : '#b9aed8'; g.font = font(22, 800); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(r.dayLetters[i] ?? '', cx, cy + 1);
  });
  g.textAlign = 'left';
  g.fillStyle = '#7cf29a'; g.font = font(30, 800); g.textAlign = 'right';
  g.fillText('Play free · Restock. Flip. Get banned.', W - 72, 920);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.font = font(22, 600); g.textAlign = 'left';
  g.fillText('All brands are parodies.', 72, 1010);

  return new Promise((resolve) => c.toBlob((b) => resolve(b), 'image/png'));
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('icon'));
    img.src = src;
  });
}
function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function roundImage(g: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, size: number, r: number): void {
  g.save(); roundRect(g, x, y, size, size, r); g.clip(); g.drawImage(img, x, y, size, size); g.restore();
}
/** Verdict font sizes tried in order; the first that fits on one line wins, else the smallest (which then wraps to two lines). */
export const VERDICT_SIZES: { px: number; lh: number }[] = [{ px: 52, lh: 60 }, { px: 44, lh: 52 }];
/** Picks the verdict font: `measure(px)` returns the one-line width at that size. Pure, so it is unit tested without a canvas. */
export function fitVerdict(measure: (px: number) => number, maxW: number): { px: number; lh: number } {
  for (const sz of VERDICT_SIZES) if (measure(sz.px) <= maxW) return sz;
  return VERDICT_SIZES[VERDICT_SIZES.length - 1];
}
/** Baseline for the personal-best line: a fixed gap under the verdict's last line. */
export function bestLineY(verdictY: number, lines: number, lh: number): number {
  return verdictY + Math.max(0, lines - 1) * lh + 48;
}
/** Draws up to maxLines word-wrapped lines and returns how many were drawn. */
function wrapText(g: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number, maxLines: number): number {
  const words = text.split(' ');
  let line = '', lines = 0;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (g.measureText(test).width > maxW && line) {
      g.fillText(line, x, y + lines * lh); lines += 1; line = w;
      if (lines >= maxLines - 1) break;
    } else line = test;
  }
  if (line && lines < maxLines) { g.fillText(line, x, y + lines * lh); lines += 1; }
  return lines;
}
