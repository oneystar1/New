// Behind-the-pitcher batting view (Ken Griffey Jr. style).
import { W, H, ctx, rect, misc, miscC, player, text, rgb, strokeRect, shadow, ellipse, textWidth } from '../gfx.js';
import { getComposite } from '../assets.js';
import { SPECIES } from '../data/pokemon.js';
import { timeOfDay, drawSky, drawCloud, drawCrowd, drawWall, drawLightTower, drawBoardFrame, dirtTexture, lightLevel, tintFor, rgbA, dim, GRASS, hash, BOARDS } from './stadium.js';
import { fx } from './fx.js';

const PLATE_Y = 152;          // screen y of the ground at home plate
const MOUND_Z = 60.5;
const UMPIRE_TEAM = { id: 'ump', colors: { primary: [40, 40, 70], secondary: [25, 25, 50], pants: [60, 60, 80] } };

/** Perspective: pixels per foot at depth z (z=0 plate, z=60 mound, nearer camera). */
function k(z) { return 10 + 3.5 * (z / MOUND_Z); }
function groundY(z) { return PLATE_Y + z * (86 / MOUND_Z); }
/** Inverse: world depth for a screen row. */
function zAt(sy) { return (sy - PLATE_Y) * MOUND_Z / 86; }
export function project(x, y, z) { const kk = k(z); return { sx: W / 2 - x * kk, sy: groundY(z) - y * kk, k: kk }; }

const stadiums = [null, null, null];
const BOARD = { x: 118, y: 36, w: 84, h: 30 };

function buildStadium(tod, teams) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const L = lightLevel(tod);
  const home = teams ? teams[1].colors.primary : null, away = teams ? teams[0].colors.primary : null;
  // ---- sky
  drawSky(g, W, 96, tod, 224, 26);
  drawCloud(g, 22, 20, 44, tod); drawCloud(g, 180, 12, 34, tod); drawCloud(g, 286, 34, 28, tod);
  // ---- light towers behind the upper deck
  drawLightTower(g, 34, 6, 58, tod === 2); drawLightTower(g, 286, 6, 58, tod === 2);
  // ---- upper deck: roof, crowd, facade
  g.fillStyle = tod === 2 ? '#2a2e44' : '#5a6080'; g.fillRect(0, 52, W, 3);
  drawCrowd(g, 0, 55, W, 18, { tod, home, away, seed: 11, rowH: 4, density: 0.85 });
  g.fillStyle = tod === 2 ? '#1e2236' : '#3c4262'; g.fillRect(0, 73, W, 6);
  // press box band with the park name
  g.fillStyle = tod === 2 ? '#2d3150' : '#4c5278'; g.fillRect(0, 79, W, 8);
  for (let x = 6; x < W; x += 22) { g.fillStyle = tod === 2 ? '#ffe9a0' : '#9fb0d8'; g.fillRect(x, 81, 12, 4); }
  // ---- lower deck crowd (behind the backstop), closer so bigger rows
  drawCrowd(g, 0, 87, W, 26, { tod, home, away, seed: 23, rowH: 5, density: 0.92 });
  // ---- backstop wall (padded, team-neutral green) and the screen posts
  drawWall(g, 0, 113, W, 12, tod, [38, 96, 58]);
  for (let x = 40; x < W; x += 60) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, 113, 1, 12); }
  // ---- dugouts in the corners
  for (const side of [-1, 1]) {
    const x = side < 0 ? 0 : W - 74;
    const col = side < 0 ? (teams ? teams[0].colors.primary : [80, 80, 100]) : (teams ? teams[1].colors.primary : [80, 80, 100]);
    g.fillStyle = rgbA(dim([28, 30, 44], L)); g.fillRect(x, 108, 74, 20);
    g.fillStyle = rgbA(dim(col, L * 0.9)); g.fillRect(x, 106, 74, 3);
    g.fillStyle = rgbA(dim([200, 205, 215], L)); g.fillRect(x, 124, 74, 1); // rail
    for (let rx = x + 6; rx < x + 74; rx += 12) g.fillRect(rx, 124, 1, 5);
    g.fillStyle = rgbA(dim([120, 120, 130], L)); g.fillRect(x, 128, 74, 2);
  }
  // ---- field: perspective checkerboard grass (foul territory & between plate and mound)
  const img = g.getImageData(0, 125, W, H - 125);
  const d = img.data;
  const ga = dim(GRASS.a, L), gb = dim(GRASS.b, L);
  for (let sy = 125; sy < H; sy++) {
    const z = zAt(sy); const kk = k(z);
    for (let sx = 0; sx < W; sx++) {
      const wx = (W / 2 - sx) / kk;
      const check = (Math.floor(wx / 9) + Math.floor(z / 9)) & 1;
      const col = check ? ga : gb;
      const i = ((sy - 125) * W + sx) * 4;
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 125);
  // ---- dirt: home plate circle, the batter's area and the mound
  const dirtPath = (fn) => { g.save(); g.beginPath(); fn(); g.closePath(); g.clip(); dirtTexture(g, 0, 100, W, H - 100, tod); g.restore(); };
  dirtPath(() => g.ellipse(W / 2, PLATE_Y + 3, 92, 20, 0, 0, Math.PI * 2));
  // darker lip around the circle
  g.strokeStyle = rgbA(dim([150, 108, 66], L)); g.lineWidth = 1; g.beginPath(); g.ellipse(W / 2, PLATE_Y + 3, 92, 20, 0, 0, Math.PI * 2); g.stroke();
  // mound (bottom of the screen) with the rubber
  dirtPath(() => g.ellipse(W / 2, H + 2, 96, 30, 0, 0, Math.PI * 2));
  g.fillStyle = rgbA(dim([226, 226, 226], L)); g.fillRect(W / 2 - 7, H - 4, 14, 2);
  // ---- chalk: foul lines run from the plate corners toward the camera, batter's boxes, catcher's box
  g.strokeStyle = rgbA([245, 245, 245], 0.85); g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(W / 2 - 4, PLATE_Y + 1); g.lineTo(-40, H); g.moveTo(W / 2 + 4, PLATE_Y + 1); g.lineTo(W + 40, H); g.stroke();
  g.lineWidth = 1; g.strokeStyle = rgbA([245, 245, 245], 0.9);
  const box = (x0, x1, z0, z1) => { const a = project(x0, 0, z0), b = project(x1, 0, z0), c2 = project(x1, 0, z1), dd = project(x0, 0, z1); g.beginPath(); g.moveTo(a.sx, a.sy); g.lineTo(b.sx, b.sy); g.lineTo(c2.sx, c2.sy); g.lineTo(dd.sx, dd.sy); g.closePath(); g.stroke(); };
  box(1.2, 5.2, -3, 3); box(-1.2, -5.2, -3, 3);     // batter's boxes
  box(-3.6, 3.6, -11, -3.4);                       // catcher's box
  // on-deck circles
  for (const sx of [-13, 13]) { const p = project(sx, 0, -7); g.beginPath(); g.ellipse(p.sx, p.sy, 12, 3.5, 0, 0, Math.PI * 2); g.stroke(); }
  // ---- main scoreboard on the upper deck facade
  drawBoardFrame(g, BOARD.x, BOARD.y, BOARD.w, BOARD.h);
  // ---- night: lamp glow pools on the grass
  if (tod === 2) {
    for (const [x, y] of [[34, 150], [286, 150], [160, 190]]) {
      const grad = g.createRadialGradient(x, y, 10, x, y, 120);
      grad.addColorStop(0, 'rgba(255,240,200,0.16)'); grad.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = grad; g.fillRect(0, 100, W, H - 100);
    }
  }
  const tint = tintFor(tod);
  if (tint) { g.fillStyle = tint; g.fillRect(0, 0, W, H); }
  return c;
}

let builtFor = null;
function stadiumFor(tod, m) {
  const key = m.teams[0].id + '|' + m.teams[1].id;
  if (builtFor !== key) { stadiums.fill(null); builtFor = key; }
  if (!stadiums[tod]) stadiums[tod] = buildStadium(tod, m.teams);
  return stadiums[tod];
}

function abbr(team) { return team.name.slice(0, 3).toUpperCase(); }

/** Live numbers on the big board: both teams' runs, inning, count and outs. */
function drawBoardText(m, t) {
  const { x, y } = BOARD;
  const led = '#ffb830', ledDim = '#5a3a10';
  text('POKE BALL PARK', x + BOARD.w / 2, y + 2, { align: 'center', color: '#ffd84a' });
  for (let i = 0; i < 2; i++) {
    const tm = m.teams[i];
    text(abbr(tm), x + 4, y + 11 + i * 9, { color: led });
    text(String(m.runs[i]), x + 34, y + 11 + i * 9, { color: '#fff', align: 'right' });
    if (m.battingTeam === i && Math.floor(t * 2) % 2 === 0) rect(x + 36, y + 13 + i * 9, 3, 3, '#ff6a3a');
  }
  text(m.inningLabel(), x + 80, y + 11, { color: led, align: 'right' });
  // count lights B S O
  const cx = x + 46, cy = y + 22;
  text('B', cx, cy, { color: ledDim }); for (let i = 0; i < 3; i++) rect(cx + 7 + i * 4, cy + 2, 3, 3, i < m.balls ? '#5ad66a' : '#20321e');
  text('S', cx + 20, cy, { color: ledDim }); for (let i = 0; i < 2; i++) rect(cx + 27 + i * 4, cy + 2, 3, 3, i < m.strikes ? '#ff5a4a' : '#321e1e');
  for (let i = 0; i < 2; i++) rect(cx + 36 + i * 4, cy + 2, 3, 3, i < m.outs ? '#ffb830' : '#32281e');
}

export function drawBatView(play) {
  const m = play.m;
  const tod = timeOfDay(m);
  ctx.drawImage(stadiumFor(tod, m), 0, 0);
  drawBoardText(m, play.t);
  const batTeam = m.teams[m.battingTeam], fldTeam = m.teams[m.fieldingTeam];
  // dugout bench: next two hitters sit in the batting team's dugout (away = left)
  const dugX = m.battingTeam === 0 ? 14 : W - 60;
  for (let i = 1; i <= 2; i++) {
    const slot = (m.batterIdx[m.battingTeam] + i) % 9;
    const comp = getComposite(batTeam.roster[slot].species, batTeam);
    ctx.save(); ctx.beginPath(); ctx.rect(dugX - 16, 100, 70, 24); ctx.clip();
    player(comp, 'idle_front', dugX + i * 22, 134, 1);
    ctx.restore();
  }
  // home plate
  misc('homeplate', W / 2 - 4, PLATE_Y - 3);
  // strike zone guide
  const zx = W / 2 - 0.85 * 10, zy = PLATE_Y - 3.6 * 10;
  ctx.globalAlpha = 0.3; strokeRect(zx, zy, 17, 21, '#ffffff'); ctx.globalAlpha = 1;
  for (const [cx, cy] of [[zx, zy], [zx + 15, zy], [zx, zy + 19], [zx + 15, zy + 19]]) rect(cx, cy, 2, 2, 'rgba(255,255,255,0.7)');

  // on-deck batter waits in the circle on the batting team's side
  const nextSlot = (m.batterIdx[m.battingTeam] + 1) % 9;
  const onDeck = getComposite(batTeam.roster[nextSlot].species, batTeam);
  const odp = project(m.battingTeam === 0 ? 13 : -13, 0, -7);
  shadow(odp.sx, odp.sy, 6, 2);
  player(onDeck, Math.floor(play.t) % 3 === 0 ? 'bat_load' : 'bat_stance', odp.sx, odp.sy, 1.2, m.battingTeam !== 0);

  // umpire & catcher (front views)
  const ump = getComposite('umpire', UMPIRE_TEAM);
  shadow(W / 2 + 12, groundY(-19) + 2, 9, 3);
  player(ump, 'crouch_front', W / 2 + 12, groundY(-19) + 2, 1.5);
  const catcherSlot = fldTeam.roster.find(r => r.pos === 'C');
  const catcher = getComposite(catcherSlot.species, fldTeam);
  shadow(W / 2 + 1, groundY(-12) + 3, 11, 3.5);
  player(catcher, play.catchFlash > 0 ? 'catch_front' : 'crouch_front', W / 2 + 1, groundY(-12) + 3, 1.7);

  // batter (side view)
  const bx = (play.handed === 'R' ? -2.9 : 2.9) + play.batterX;
  const bp = project(bx, 0, 0.5);
  const batter = getComposite(m.batter.species, batTeam);
  let frame = play.batAnim;
  if (frame === 'bat_swing' && play.batAnimT > 0.12) frame = 'bat_follow';
  if (frame === 'bat_follow' && play.batAnimT > 0.6 && play.phase === 'pitching') frame = 'bat_stance';
  if (play.phase === 'pitching' || play.phase === 'intro') {
    // idle waggle
    frame = (Math.floor(play.t * 2) % 4 === 0) ? 'bat_load' : 'bat_stance';
    if (play.swing) frame = play.batAnim;
  }
  shadow(bp.sx, bp.sy, 13, 4);
  player(batter, frame, bp.sx, bp.sy, 2, play.handed === 'L');
  // bat swoosh
  if (play.swing && play.batAnim === 'bat_swing' && play.batAnimT < 0.14) {
    ctx.globalAlpha = 0.55 - play.batAnimT * 3;
    const dir = play.handed === 'L' ? -1 : 1;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath();
    ctx.ellipse(bp.sx - dir * 6, bp.sy - 30, 34, 10, 0, dir > 0 ? Math.PI * 1.1 : Math.PI * 1.55, dir > 0 ? Math.PI * 1.45 : Math.PI * 1.9); ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // ball in flight (between pitcher and plate)
  if (play.pitch && play.phase === 'flight') {
    const p = play.pitch;
    const pr = project(p.x, p.y, p.z);
    const sh = project(p.x, 0, p.z);
    ctx.globalAlpha = 0.3; ellipse(sh.sx, sh.sy, 2 + p.z * 0.05, 1 + p.z * 0.015, '#000'); ctx.globalAlpha = 1;
    const size = p.z > 48 ? 'ball12' : p.z > 36 ? 'ball10' : p.z > 24 ? 'ball8' : p.z > 12 ? 'ball6' : p.z > 5 ? 'ball4' : 'ball3';
    const vanished = p.def.vanish && p.z < 34 && p.z > 12;   // Shadow Ball disappears mid-flight
    if (!vanished) {
      // special pitches leave a type-coloured trail
      if (p.def.special && play.t % (1 / 30) < 1 / 60) fx.pitchTrail(pr.sx, pr.sy, p.def, p.z);
      miscC(size, pr.sx, pr.sy);
    }
  }

  // pitch aim cursor for the human pitcher during selection
  if (play.phase === 'pitching' && play.fieldInput) {
    const c = project(play.aim.x, play.aim.y, 0);
    if (Math.floor(play.t * 8) % 2 === 0) misc('cursor', c.sx - 4, c.sy - 4);
  }

  // pitcher (back view, foreground)
  const pitcher = getComposite(m.pitcher.species, fldTeam);
  const pp = project(0, 0, MOUND_Z);
  let pf = play.pitchAnim;
  if (pf === 'pitch_release' && play.pitchAnimT > 0.5) pf = 'pitch_set';
  shadow(pp.sx, pp.sy - 1, 16, 5);
  player(pitcher, pf, pp.sx, pp.sy, 2.2, play.pitcherHand === 'L');
  fx.drawScreen();
}

/** Reset cached backdrops (e.g. when returning to the title). */
export function resetStadium() { stadiums.fill(null); builtFor = null; }
