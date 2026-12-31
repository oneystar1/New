// Overhead fielding / base-running view.
import { W, H, ctx, rect, misc, miscC, player, text, rgb, shadow, ellipse, textWidth } from '../gfx.js';
import { getComposite } from '../assets.js';
import { BASES, fenceDistance, FENCE_LINE, FENCE_CENTER, MOUND } from '../game/field.js';
import { timeOfDay, drawCrowd, drawWall, drawLightTower, drawBoardFrame, dirtTexture, lightLevel, tintFor, rgbA, dim, GRASS, hash, BOARDS } from './stadium.js';
import { fx } from './fx.js';

const SX = 0.72, SZ = 0.45, SY = 0.55;  // px per foot: lateral, depth, height
const HOME = { x: W / 2, y: 206 };
let cam = { x: 0, y: 0 };

function proj(x, z, y = 0) {
  return { sx: HOME.x + x * SX - cam.x, sy: HOME.y - z * SZ - y * SY - cam.y, gy: HOME.y - z * SZ - cam.y };
}

const fieldImgs = [null, null, null];
let builtFor = null;
const FW = 600, FH = 330, FOX = 300, FOY = 262; // offscreen field image; home at (FOX,FOY)
const BOARD = { w: 96, h: 26 };
const SKIN_DOTS = [[245, 210, 170], [220, 170, 120], [160, 110, 70]];

function buildField(tod, teams) {
  const c = document.createElement('canvas'); c.width = FW; c.height = FH;
  const g = c.getContext('2d');
  const L = lightLevel(tod);
  const P = (x, z) => [FOX + x * SX, FOY - z * SZ];
  const home = teams ? teams[1].colors.primary : null, away = teams ? teams[0].colors.primary : null;
  // ---- concourse / stands all around
  g.fillStyle = rgbA(dim([58, 62, 84], L)); g.fillRect(0, 0, FW, FH);
  // outfield bowl: concentric crowd rows following the fence arc
  const fenceR = th => fenceDistance(Math.sin(th) * 400, Math.cos(th) * 400);
  const ring = (r0, r1) => { g.beginPath(); for (let a = -90; a <= 90; a += 2) { const th = a * Math.PI / 180; const r = (Math.abs(a) <= 45 ? fenceR(th) : FENCE_LINE) + r0; const [x, y] = P(Math.sin(th) * r, Math.cos(th) * r); a === -90 ? g.moveTo(x, y) : g.lineTo(x, y); } for (let a = 90; a >= -90; a -= 2) { const th = a * Math.PI / 180; const r = (Math.abs(a) <= 45 ? fenceR(th) : FENCE_LINE) + r1; const [x, y] = P(Math.sin(th) * r, Math.cos(th) * r); g.lineTo(x, y); } g.closePath(); };
  g.save(); ring(8, 70); g.clip(); drawCrowd(g, 0, 0, FW, FH, { tod, home, away, seed: 31, rowH: 4, density: 0.88 }); g.restore();
  g.save(); ring(70, 76); g.clip(); g.fillStyle = rgbA(dim([40, 44, 62], L)); g.fillRect(0, 0, FW, FH); g.restore();
  g.save(); ring(76, 130); g.clip(); drawCrowd(g, 0, 0, FW, FH, { tod, home, away, seed: 37, rowH: 3, density: 0.8 }); g.restore();
  // ---- grass (fair + foul territory) out to the fence
  g.beginPath();
  const [hx, hy] = P(0, -70); g.moveTo(hx - 200, hy + 20);
  for (let a = -78; a <= 78; a += 2) {
    const th = a * Math.PI / 180; const r = Math.abs(a) <= 45 ? fenceR(th) + 2 : FENCE_LINE + 2;
    const [x, y] = P(Math.sin(th) * r, Math.cos(th) * r); g.lineTo(x, y);
  }
  g.lineTo(hx + 200, hy + 20); g.closePath();
  g.save(); g.clip();
  // mowed checkerboard: 18 ft squares in world space
  const ga = rgbA(dim(GRASS.a, L)), gb = rgbA(dim(GRASS.b, L));
  const sq = 18;
  for (let zz = -80; zz < 420; zz += sq) for (let xx = -300; xx < 300; xx += sq) {
    const [x, y] = P(xx, zz + sq);
    g.fillStyle = ((xx / sq + zz / sq) & 1) ? ga : gb; g.fillRect(x, y, sq * SX + 0.5, sq * SZ + 0.5);
  }
  // darker outer ring of foul-territory grass near the stands
  g.restore();
  // ---- warning track (dirt arc) and the padded wall
  g.save(); g.beginPath();
  for (let a = -46; a <= 46; a += 2) { const th = a * Math.PI / 180; const r = fenceR(th) - 9; const [x, y] = P(Math.sin(th) * r, Math.cos(th) * r); a === -46 ? g.moveTo(x, y) : g.lineTo(x, y); }
  for (let a = 46; a >= -46; a -= 2) { const th = a * Math.PI / 180; const r = fenceR(th) + 1; const [x, y] = P(Math.sin(th) * r, Math.cos(th) * r); g.lineTo(x, y); }
  g.closePath(); g.clip(); dirtTexture(g, 0, 0, FW, FH, tod, [186, 140, 92]); g.restore();
  // wall: thick arc with pad seams and a yellow top line; sponsor boards along it
  g.lineCap = 'butt';
  g.strokeStyle = rgbA(dim([30, 86, 50], L)); g.lineWidth = 7; g.beginPath();
  for (let a = -46; a <= 46; a += 1) { const th = a * Math.PI / 180; const r = fenceR(th) + 4; const [x, y] = P(Math.sin(th) * r, Math.cos(th) * r); a === -46 ? g.moveTo(x, y) : g.lineTo(x, y); }
  g.stroke();
  g.strokeStyle = rgbA(dim([250, 220, 70], Math.max(0.9, L))); g.lineWidth = 1.5; g.beginPath();
  for (let a = -46; a <= 46; a += 1) { const th = a * Math.PI / 180; const r = fenceR(th) + 0.5; const [x, y] = P(Math.sin(th) * r, Math.cos(th) * r); a === -46 ? g.moveTo(x, y) : g.lineTo(x, y); }
  g.stroke();
  for (let a = -40; a <= 40; a += 10) { const th = a * Math.PI / 180; const r = fenceR(th) + 1; const [x, y] = P(Math.sin(th) * r, Math.cos(th) * r); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x, y, 1, 6); }
  // side walls down the lines (from the foul poles toward the dugouts)
  for (const s of [-1, 1]) {
    const [x0, y0] = P(s * FENCE_LINE * 0.707, FENCE_LINE * 0.707); const [x1, y1] = P(s * 150, -20);
    g.strokeStyle = rgbA(dim([30, 86, 50], L)); g.lineWidth = 5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = rgbA(dim([250, 220, 70], Math.max(0.9, L))); g.lineWidth = 1; g.beginPath(); g.moveTo(x0 - s * 2, y0); g.lineTo(x1 - s * 2, y1); g.stroke();
  }
  // backstop behind the plate
  { const [bx, by] = P(0, -58); g.fillStyle = rgbA(dim([30, 86, 50], L)); g.beginPath(); g.ellipse(bx, by, 95, 20, 0, Math.PI, Math.PI * 2, true); g.ellipse(bx, by, 88, 15, 0, Math.PI * 2, Math.PI, false); g.fill(); }
  // bullpens in foul territory with two mounds each
  for (const s of [-1, 1]) {
    const [bx, by] = P(s * 178, 168);
    g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 1; g.strokeRect(bx - 11.5, by - 12.5, 23, 18);
    for (const dy of [-8, 0]) { g.fillStyle = rgbA(dim([196, 148, 96], L)); g.beginPath(); g.ellipse(bx + 5, by + dy, 4, 2, 0, 0, Math.PI * 2); g.fill(); g.fillRect(bx - 8, by + dy - 1, 4, 2); }
  }
  // dugouts beside the lines near the plate
  for (const s of [-1, 1]) {
    const col = teams ? (s < 0 ? teams[0].colors.primary : teams[1].colors.primary) : [90, 90, 110];
    const [dx, dy] = P(s * 108, -2);
    g.fillStyle = rgbA(dim([26, 28, 40], L)); g.fillRect(dx - 18, dy - 4, 36, 9);
    g.fillStyle = rgbA(dim(col, L)); g.fillRect(dx - 18, dy - 6, 36, 2);
    g.fillStyle = rgbA(dim([200, 205, 215], L)); g.fillRect(dx - 18, dy + 4, 36, 1);
    for (let i = 0; i < 5; i++) { g.fillStyle = rgbA(dim(SKIN_DOTS[i % SKIN_DOTS.length], L)); g.fillRect(dx - 14 + i * 7, dy - 2, 2, 2); g.fillStyle = rgbA(dim(col, L)); g.fillRect(dx - 14 + i * 7, dy, 2, 3); }
  }
  // ---- infield dirt: arc from the plate around the bases
  g.save(); g.beginPath(); const [ax, ay] = P(0, -14); g.moveTo(ax, ay);
  for (let a = -52; a <= 52; a += 3) { const th = a * Math.PI / 180; const [x, y] = P(Math.sin(th) * 152, Math.cos(th) * 152 - 6); g.lineTo(x, y); }
  g.closePath(); g.clip(); dirtTexture(g, 0, 0, FW, FH, tod); g.restore();
  // infield grass diamond inside the base paths
  g.fillStyle = rgbA(dim(GRASS.b, L)); g.beginPath();
  const inset = [[0, 12], [52, 64], [0, 118], [-52, 64]];
  inset.forEach(([x, z], i) => { const [px, py] = P(x, z); i ? g.lineTo(px, py) : g.moveTo(px, py); });
  g.closePath(); g.fill();
  // mower stripes on the infield grass
  g.save(); g.clip(); for (let zz = 12; zz < 118; zz += 12) { const [, y] = P(0, zz); g.fillStyle = rgbA(dim(GRASS.a, L)); g.fillRect(0, y - 6 * SZ, FW, 6 * SZ); } g.restore();
  // base paths (dirt, textured) and the running lane
  g.save(); g.beginPath(); g.lineWidth = 7; g.lineJoin = 'round';
  [0, 1, 2, 3, 0].forEach((b, i) => { const [x, y] = P(BASES[b].x, BASES[b].z); i ? g.lineTo(x, y) : g.moveTo(x, y) });
  g.strokeStyle = rgbA(dim([196, 148, 96], L)); g.stroke(); g.restore();
  // cutouts around each base and the mound
  for (let b = 1; b <= 3; b++) { const [x, y] = P(BASES[b].x, BASES[b].z); g.fillStyle = rgbA(dim([196, 148, 96], L)); g.beginPath(); g.ellipse(x, y, 9, 5, 0, 0, Math.PI * 2); g.fill(); }
  { const [mx, my] = P(MOUND.x, MOUND.z); g.fillStyle = rgbA(dim([196, 148, 96], L)); g.beginPath(); g.ellipse(mx, my, 10, 5.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = rgbA(dim([214, 170, 118], L)); g.beginPath(); g.ellipse(mx, my - 1, 6, 3, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#eee'; g.fillRect(mx - 2, my - 1, 4, 1); }
  // ---- chalk: foul lines, batter's boxes, coaches' boxes, on-deck circles
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1.2; g.beginPath();
  const [h0x, h0y] = P(0, 0); g.moveTo(h0x, h0y); let [lx, ly] = P(-FENCE_LINE * 0.707, FENCE_LINE * 0.707); g.lineTo(lx, ly);
  g.moveTo(h0x, h0y); [lx, ly] = P(FENCE_LINE * 0.707, FENCE_LINE * 0.707); g.lineTo(lx, ly); g.stroke();
  g.lineWidth = 1;
  for (const s of [-1, 1]) { const [bx, by] = P(s * 3.2, 0); g.strokeRect(bx - 2.5, by - 3.5, 5, 6); }
  for (const s of [-1, 1]) { const [cx, cy] = P(s * 104, 80); g.strokeRect(cx - 6, cy - 3, 12, 6); }
  for (const s of [-1, 1]) { const [cx, cy] = P(s * 30, -28); g.beginPath(); g.ellipse(cx, cy, 5, 2.5, 0, 0, Math.PI * 2); g.stroke(); }
  // home plate dirt circle lip
  { const [px, py] = P(0, 0); g.strokeStyle = rgbA(dim([150, 108, 66], L)); g.beginPath(); g.ellipse(px, py + 1, 20, 10, 0, 0, Math.PI * 2); g.stroke(); }
  // ---- distance markers and sponsor boards on the wall
  const marks = [[-44, '310'], [-22, '355'], [0, '385'], [22, '355'], [44, '310']];
  // (text is drawn live by drawWallText so it uses the bitmap font)
  // ---- foul poles
  for (const s of [-1, 1]) { const [x, y] = P(s * FENCE_LINE * 0.707, FENCE_LINE * 0.707); g.fillStyle = '#ffd83c'; g.fillRect(x - 1, y - 22, 2, 22); g.fillStyle = '#ffe98a'; g.fillRect(x - 1 + (s < 0 ? 2 : -3), y - 22, 3, 7); }
  // ---- scoreboard beyond centre field, light towers at the corners
  { const [bx, by] = P(0, FENCE_CENTER + 48); drawBoardFrame(g, bx - BOARD.w / 2, by - BOARD.h / 2, BOARD.w, BOARD.h); }
  for (const [x, z] of [[-200, 300], [200, 300], [-250, 60], [250, 60]]) { const [tx, ty] = P(x, z); drawLightTower(g, tx, ty - 30, 30, tod === 2, 18); }
  // night tint and lamp glow
  if (tod === 2) {
    for (const [x, z] of [[-200, 300], [200, 300], [-250, 60], [250, 60]]) {
      const [tx, ty] = P(x, z);
      const grad = g.createRadialGradient(tx, ty, 10, tx, ty, 200);
      grad.addColorStop(0, 'rgba(255,240,200,0.14)'); grad.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = grad; g.fillRect(0, 0, FW, FH);
    }
  }
  const tint = tintFor(tod);
  if (tint) { g.fillStyle = tint; g.fillRect(0, 0, FW, FH); }
  c.marks = marks;
  return c;
}

function fieldFor(tod, teams) {
  const key = teams ? teams[0].id + '|' + teams[1].id : 'none';
  if (builtFor !== key) { fieldImgs.fill(null); builtFor = key; }
  if (!fieldImgs[tod]) fieldImgs[tod] = buildField(tod, teams);
  return fieldImgs[tod];
}

/** Bitmap-font text that lives on the field: wall numbers, sponsor boards, the big board. */
function drawFieldText(m, cx, cy) {
  const pr = (x, z, y = 0) => ({ sx: HOME.x + x * SX - cx, sy: HOME.y - z * SZ - y * SY - cy });
  for (const [a, label] of [[-44, '310'], [-22, '355'], [0, '385'], [22, '355'], [44, '310']]) {
    const th = a * Math.PI / 180; const r = fenceDistance(Math.sin(th) * 400, Math.cos(th) * 400) + 4;
    const p = pr(Math.sin(th) * r, Math.cos(th) * r);
    text(label, p.sx, p.sy - 3, { align: 'center', color: '#fff' });
  }
  const boards = [[-33, BOARDS[1]], [-11, BOARDS[0]], [11, BOARDS[3]], [33, BOARDS[2]]];
  for (const [a, b] of boards) {
    const th = a * Math.PI / 180; const r = fenceDistance(Math.sin(th) * 400, Math.cos(th) * 400) + 4;
    const p = pr(Math.sin(th) * r, Math.cos(th) * r);
    const w = textWidth(b.text) + 6;
    rect(p.sx - w / 2, p.sy - 5, w, 9, rgb(b.bg)); rect(p.sx - w / 2, p.sy - 5, w, 1, 'rgba(255,255,255,0.4)');
    text(b.text, p.sx, p.sy - 4, { align: 'center', color: b.fg });
  }
  if (m) {
    const p = pr(0, FENCE_CENTER + 48);
    const x = p.sx - BOARD.w / 2, y = p.sy - BOARD.h / 2;
    for (let i = 0; i < 2; i++) {
      text(m.teams[i].name.slice(0, 3), x + 4, y + 4 + i * 9, { color: '#ffb830' });
      text(String(m.runs[i]), x + 34, y + 4 + i * 9, { color: '#fff', align: 'right' });
      text(String(m.hits[i]), x + 48, y + 4 + i * 9, { color: '#9ad', align: 'right' });
    }
    text(m.inningLabel(), x + BOARD.w - 4, y + 4, { color: '#ffb830', align: 'right' });
    for (let i = 0; i < 3; i++) rect(x + BOARD.w - 16 + i * 4, y + 15, 3, 3, i < m.outs ? '#ff5a4a' : '#32281e');
  }
}

export function drawFieldView(play) {
  const m = play.m;
  const tod = timeOfDay(m);
  const img = fieldFor(tod, m.teams);
  const ball = play.ball;
  // camera follows the ball (clamped so the diamond stays visible)
  const focusX = ball.x * SX, focusZ = ball.z;
  const targetX = Math.max(-130, Math.min(130, focusX * 0.85));
  const targetY = Math.max(-80, Math.min(0, -(focusZ - 120) * SZ * 0.9));
  cam.x += (targetX - cam.x) * 0.1; cam.y += (targetY - cam.y) * 0.1;
  const [ox, oy] = fx.offset();
  const cx = cam.x + ox, cy = cam.y + oy;
  ctx.drawImage(img, HOME.x - FOX - cx, HOME.y - FOY - cy);
  drawFieldText(m, cx, cy);
  const pr = (x, z, y = 0) => ({ sx: HOME.x + x * SX - cx, sy: HOME.y - z * SZ - y * SY - cy, gy: HOME.y - z * SZ - cy });
  // bases
  for (let b = 0; b < 4; b++) {
    const p = pr(BASES[b].x, BASES[b].z);
    if (b === 0) misc('homeplate', p.sx - 3, p.sy - 2); else misc('base', p.sx - 3, p.sy - 3);
  }
  // ball trail (world particles are drawn before the sprites so dust sits under feet)
  fx.drawWorld(pr);
  // draw list sorted by depth (far first)
  const items = [];
  const fldTeam = m.teams[m.fieldingTeam], batTeam = m.teams[m.battingTeam];
  for (let i = 0; i < play.fielders.length; i++) {
    const f = play.fielders[i];
    const comp = getComposite(fldTeam.roster[f.slot].species, fldTeam);
    let frame = 'ready_front', flip = false;
    if (f.catchT > 0) frame = ball.y > 6 || f.catchHigh ? 'catch_high' : 'catch_front';
    else if (f.throwT > 0) { frame = 'throw_side'; flip = f.facing > 0; }
    else if (f.moving) { frame = 'run' + (1 + Math.floor(f.anim * 10) % 4); flip = f.facing > 0; }
    else if (f.hasBall) frame = 'idle_front';
    items.push({ z: f.z, draw: () => { const p = pr(f.x, f.z); shadow(p.sx, p.sy + 1, 7, 2.5); player(comp, frame, p.sx, p.sy + 2, 1, flip);
      if (i === play.activeFielder && play.fieldInput && !play.dead) misc('arrow_up', p.sx - 4, p.sy - 38 + Math.sin(play.t * 8) * 2); } });
  }
  for (const r of play.runners) {
    if (r.state === 'out' || r.state === 'scored') continue;
    const comp = getComposite(batTeam.roster[r.slot].species, batTeam);
    const running = r.state === 'run' || r.state === 'back';
    let frame = running ? 'run' + (1 + Math.floor(r.anim * 10) % 4) : 'idle_front';
    if (running && r.to !== 4 && r.to !== 1 && r.progress > 0.84 && r.state === 'run') frame = 'slide';
    items.push({ z: r.z - 0.1, draw: () => { const p = pr(r.x, r.z); shadow(p.sx, p.sy + 1, frame === 'slide' ? 11 : 7, 2.5); player(comp, frame, p.sx, p.sy + 2, 1, r.facing > 0); } });
  }
  // ball
  if (!play.ballHeld() && play.phase !== 'homerun') {
    items.push({ z: ball.z - 0.2, draw: () => {
      const g = pr(ball.x, ball.z, 0);
      const sh = Math.max(1, 3 - ball.y * 0.02);
      ctx.globalAlpha = 0.35; ellipse(g.sx, g.gy, sh, sh * 0.5, '#000'); ctx.globalAlpha = 1;
      const p = pr(ball.x, ball.z, ball.y);
      const size = ball.y > 60 ? 'ball8' : ball.y > 30 ? 'ball6' : ball.y > 8 ? 'ball4' : 'ball3';
      // motion streak for fast balls
      const sp = ball.speed();
      if (sp > 60) { ctx.globalAlpha = 0.35; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.sx, p.sy); ctx.lineTo(p.sx - ball.vx * SX * 0.05, p.sy + (ball.vz * SZ + ball.vy * SY) * 0.05); ctx.stroke(); ctx.globalAlpha = 1; }
      miscC(size, p.sx, p.sy);
    } });
  } else if (play.phase === 'homerun') {
    const p = pr(ball.x, ball.z, 60 + Math.sin(play.t * 3) * 5);
    misc('star', p.sx - 3, p.sy - 3);
  }
  items.sort((a, b) => b.z - a.z);
  for (const it of items) it.draw();
  fx.drawScreen();
}

export function resetCamera() { cam = { x: 0, y: 0 }; }
export function resetField() { fieldImgs.fill(null); builtFor = null; }

/** Draw the empty field with an explicit camera (used by the formation chart and menus). */
export function drawFieldBackdrop(cx, cy, teams = null, tod = 0) {
  ctx.drawImage(fieldFor(tod, teams), HOME.x - FOX - cx, HOME.y - FOY - cy);
  drawFieldText(null, cx, cy);
}
export function projectStatic(x, z, cx, cy, y = 0) {
  return { sx: HOME.x + x * SX - cx, sy: HOME.y - z * SZ - y * SY - cy };
}
export { proj as projectField };
