// Formation chart: the whole defence on the diamond with a name/position
// label under every player, like a football depth-chart graphic.
import { W, H, ctx, rect, text, panel, rgb, textWidth, player, misc, head, shadow, bevel, tab, shadeRgb } from '../gfx.js';
import { getComposite } from '../assets.js';
import { drawFieldBackdrop, projectStatic } from './fieldview.js';
import { POSITIONS, BASES } from '../game/field.js';
import { SPECIES } from '../data/pokemon.js';

const CAM = { x: 0, y: 10 };
// Chart positions (feet) are spread wider than real fielding spots so the labels never overlap.
const CHART = {
  P: { x: 0, z: 64 }, C: { x: 0, z: -24 },
  '1B': { x: 118, z: 84 }, '2B': { x: 50, z: 168 }, '3B': { x: -118, z: 84 }, SS: { x: -50, z: 168 },
  LF: { x: -150, z: 255 }, CF: { x: 0, z: 300 }, RF: { x: 150, z: 255 },
};

export function drawFormation(team, { title = '', subtitle = '', t = 0, teams = null, tod = 0 } = {}) {
  drawFieldBackdrop(CAM.x, CAM.y, teams, tod);
  for (let b = 0; b < 4; b++) {
    const p = projectStatic(BASES[b].x, BASES[b].z, CAM.x, CAM.y);
    if (b === 0) misc('homeplate', p.sx - 3, p.sy - 2); else misc('base', p.sx - 3, p.sy - 3);
  }
  // header bar in team colour
  rect(0, 0, W, 18, rgb(team.colors.primary));
  rect(0, 0, W, 1, 'rgba(255,255,255,0.35)');
  rect(0, 17, W, 2, shadeRgb(team.colors.primary, 0.55));
  rect(0, 19, W, 1, '#05070e');
  text(title || `${team.city} ${team.name}`.toUpperCase(), 6, 5, { color: '#fff', shadow: 'rgba(0,0,0,0.6)', font: 'big' });
  if (subtitle) text(subtitle, W - 6, 6, { align: 'right', color: '#fff', shadow: 'rgba(0,0,0,0.6)' });
  // players, far first
  const slots = [...team.roster].sort((a, b) => CHART[b.pos].z - CHART[a.pos].z);
  for (const r of slots) {
    const pos = CHART[r.pos];
    const p = projectStatic(pos.x, pos.z, CAM.x, CAM.y);
    const comp = getComposite(r.species, team);
    const bob = Math.floor(t * 2 + r.order) % 2 ? 'idle_front' : 'ready_front';
    shadow(p.sx, p.sy + 1, 7, 2.5);
    player(comp, r.pos === 'C' ? 'crouch_front' : (r.pos === 'P' ? 'pitch_set' : bob), p.sx, p.sy + 2, 1);
  }
  // labels in a second pass so they always sit on top of the sprites
  for (const r of slots) {
    const pos = CHART[r.pos];
    const p = projectStatic(pos.x, pos.z, CAM.x, CAM.y);
    if (r.pos === 'C') drawLabel(SPECIES[r.species].name, r.pos, p.sx + 58, p.sy - 22, team.colors);
    else drawLabel(SPECIES[r.species].name, r.pos, p.sx, p.sy + 5, team.colors);
  }
}

/** Label plate: team-colour stripe, white name, position below. */
export function drawLabel(name, pos, cx, y, colors = { primary: [90, 160, 255] }) {
  const w = Math.max(textWidth(name), textWidth(pos)) + 10;
  const x = Math.round(cx - w / 2);
  rect(x, y, w, 20, 'rgba(5,7,14,0.9)');
  rect(x, y, w, 2, rgb(colors.primary));
  rect(x, y + 19, w, 1, '#3a4060'); rect(x, y, 1, 20, '#3a4060'); rect(x + w - 1, y, 1, 20, '#3a4060');
  text(name.toUpperCase(), cx, y + 4, { align: 'center', color: '#fff' });
  text(pos, cx, y + 12, { align: 'center', color: colors.text || '#5ab4ff' });
}

/** Batting-order strip used by the lineup scene. */
export function drawBattingOrder(team, x, y) {
  const w = 200, rowH = 18;
  bevel(x, y, w, 16 + 9 * rowH);
  tab(x + 1, y + 1, w - 2, 12, team.colors.primary);
  text('BATTING ORDER', x + w / 2, y + 3, { align: 'center', color: '#fff', shadow: 'rgba(0,0,0,0.6)' });
  team.roster.forEach((r, i) => {
    const sp = SPECIES[r.species]; const ry = y + 16 + i * rowH;
    if (i % 2) rect(x + 1, ry - 1, w - 2, rowH, 'rgba(255,255,255,0.04)');
    text(`${i + 1}`, x + 6, ry + 5, { color: '#ffd84a' });
    head(r.species, x + 16, ry);
    text(sp.name, x + 36, ry + 5, { color: '#fff' });
    text(r.pos, x + 112, ry + 5, { color: '#5ab4ff' });
    rect(x + 132, ry + 3, 30, 3, '#333'); rect(x + 132, ry + 3, Math.round(sp.power * 0.3), 3, '#ff7a4a');
    rect(x + 132, ry + 8, 30, 3, '#333'); rect(x + 132, ry + 8, Math.round(sp.contact * 0.3), 3, '#5ad66a');
    rect(x + 166, ry + 3, 30, 3, '#333'); rect(x + 166, ry + 3, Math.round(sp.speed * 0.3), 3, '#5aa0ff');
    rect(x + 166, ry + 8, 30, 3, '#333'); rect(x + 166, ry + 8, Math.round(sp.arm * 0.3), 3, '#ffd84a');
  });
}
