// Scoreboard overlay, messages and runner diamond.
import { W, H, ctx, rect, misc, text, panel, rgb, strokeRect, head, textWidth, bevel, tab, bulb, portrait, shadeRgb, ellipse } from '../gfx.js';
import { SPECIES, PITCHES, TYPE_COLORS } from '../data/pokemon.js';

function abbr(team) { return team.name.slice(0, 3).toUpperCase(); }

export function drawHud(play) {
  const m = play.m;
  if (play.phase === 'sidechange') { drawMessage(play); return; }
  const t0 = m.teams[0], t1 = m.teams[1];
  // --- score panel (top-left): two team tabs with runs, inning arrow, outs
  bevel(3, 3, 104, 36);
  for (let i = 0; i < 2; i++) {
    const tm = m.teams[i], y = 7 + i * 11;
    tab(6, y, 30, 9, tm.colors.primary);
    text(abbr(tm), 21, y + 1, { align: 'center', color: '#fff', shadow: 'rgba(0,0,0,0.5)' });
    rect(38, y, 20, 9, '#05070e');
    text(String(m.runs[i]), 56, y + 1, { align: 'right', color: '#fff' });
    if (m.battingTeam === i) diamondPip(63, y + 4, '#ffd84a');
  }
  // inning + outs column
  text(m.inningLabel(), 102, 8, { align: 'right', color: '#ffd84a' });
  text('OUT', 70, 19, { color: '#8a90a8' });
  for (let i = 0; i < 3; i++) bulb(74 + i * 9, 30, i < m.outs, '#ff5a4a', 2.5);
  // --- count lights (top-centre) in the batting view
  if (!play.fieldView) {
    bevel(W / 2 - 36, 3, 72, 14);
    text('B', W / 2 - 31, 6, { color: '#8a90a8' });
    for (let i = 0; i < 3; i++) bulb(W / 2 - 22 + i * 7, 9.5, i < m.balls, '#5ad66a', 2.5);
    text('S', W / 2 + 3, 6, { color: '#8a90a8' });
    for (let i = 0; i < 2; i++) bulb(W / 2 + 12 + i * 7, 9.5, i < m.strikes, '#ff5a4a', 2.5);
  }
  // --- runner diamond (top-right)
  bevel(W - 33, 3, 30, 26);
  const cx = W - 18, cy = 15;
  const pts = [[cx, cy + 8], [cx + 8, cy], [cx, cy - 8], [cx - 8, cy]];
  ctx.strokeStyle = '#3a4060'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.stroke();
  for (let b = 1; b <= 3; b++) diamondPip(pts[b][0], pts[b][1], m.runners[b - 1] !== null ? '#ffd84a' : '#2a2d3a');
  diamondPip(pts[0][0], pts[0][1], '#8a90a8');
  // --- batter / pitcher cards (bottom)
  const bs = SPECIES[m.batter.species], ps = SPECIES[m.pitcher.species];
  const st = m.batterStats();
  const bt = m.teams[m.battingTeam], ft = m.teams[m.fieldingTeam];
  bevel(3, H - 27, 150, 24);
  portrait(m.batter.species, 6, H - 25, bt.colors.primary);
  text(bs.name, 29, H - 23, { color: rgb(bt.colors.text ? hexToRgb(bt.colors.text) : bt.colors.primary) });
  text(`${st.h}-${st.ab}  HR ${st.hr}`, 29, H - 14, { color: '#c8ccd8' });
  text(`${m.batterIdx[m.battingTeam] + 1}`, 149, H - 23, { align: 'right', color: '#8a90a8' });
  statBars(98, H - 14, bs);
  bevel(W - 153, H - 27, 150, 24);
  portrait(m.pitcher.species, W - 150, H - 25, ft.colors.primary);
  text(ps.name, W - 127, H - 23, { color: rgb(ft.colors.text ? hexToRgb(ft.colors.text) : ft.colors.primary) });
  // stamina gauge: 10 segments
  const stam = m.stamina[m.fieldingTeam];
  rect(W - 127, H - 13, 64, 7, '#05070e');
  for (let i = 0; i < 10; i++) {
    const on = stam > i * 10;
    const col = i >= 5 ? '#5ad66a' : i >= 2 ? '#ffd84a' : '#ff5a4a';
    rect(W - 126 + i * 6.3, H - 12, 5, 5, on ? col : '#20243a');
  }
  text(`${Math.round(stam)}`, W - 60, H - 13, { color: '#c8ccd8' });
  text('STA', W - 8, H - 22, { align: 'right', color: '#8a90a8' });
  // pitch type (shown to a human pitcher while choosing, hidden from a human batter in 2P)
  if ((play.phase === 'pitching' || play.phase === 'windup') && play.fieldInput && !play.batInput) {
    const pt = PITCHES[play.pitchTypes[play.pitchSel]];
    const label = pt.name.toUpperCase();
    const w = textWidth(label) + 14;
    const col = pt.special ? TYPE_COLORS[ps.type] : [70, 80, 120];
    rect(W / 2 - w / 2, H - 42, w, 13, '#05070e');
    tab(W / 2 - w / 2 + 1, H - 41, w - 2, 11, col);
    text(label, W / 2, H - 39, { align: 'center', color: '#fff', shadow: 'rgba(0,0,0,0.6)' });
    // selector pips
    for (let i = 0; i < play.pitchTypes.length; i++) rect(W / 2 - 10 + i * 5, H - 45, 3, 2, i === play.pitchSel ? '#fff' : '#555');
  }
  drawMessage(play);
  // --- control hints
  if (play.phase === 'pitching' && play.t < 2.5) {
    let hint = '';
    if (play.fieldInput && play.batInput) hint = 'P1 AIM+B TYPE+A PITCH   P2 A SWING B POWER';
    else if (play.fieldInput) hint = 'AIM: D-PAD  TYPE: B  PITCH: A  STEER IN FLIGHT';
    else if (play.batInput) hint = 'MOVE: D-PAD  SWING: A  POWER: B  BUNT: DOWN+A';
    if (hint) hintBar(hint);
  }
  if (play.fieldView && play.inPlayT < 2) {
    if (play.fieldInput) hintBar('MOVE FIELDER  DIR+A: THROW TO BASE');
    else if (play.batInput) hintBar('A: ADVANCE RUNNERS   B: RETREAT');
  }
}

function hexToRgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }

function diamondPip(x, y, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y - 3); ctx.lineTo(x + 3, y); ctx.lineTo(x, y + 3); ctx.lineTo(x - 3, y); ctx.closePath(); ctx.fill();
}

function statBars(x, y, sp) {
  const rows = [['P', sp.power, '#ff7a4a'], ['C', sp.contact, '#5ad66a'], ['S', sp.speed, '#5aa0ff']];
  rows.forEach(([l, v, c], i) => { rect(x + i * 14, y + 1, 12, 3, '#20243a'); rect(x + i * 14, y + 1, Math.round(v * 0.12), 3, c); text(l, x + i * 14 + 3, y - 7, { color: '#8a90a8' }); });
}

function hintBar(str) {
  const w = textWidth(str) + 12;
  rect(W / 2 - w / 2, H - 40, w, 11, 'rgba(5,7,14,0.7)');
  text(str, W / 2, H - 38, { align: 'center', color: '#e8ecf4' });
}

function drawMessage(play) {
  if (!play.message) return;
  const { text: t, big } = play.message;
  const m = play.m;
  const y = 46;
  if (big) {
    const col = m.teams[m.battingTeam].colors.primary;
    const w = textWidth(t, 1, 'big') + 28;
    const pop = Math.min(1, play.msgTimer > 0 ? 1 : 1);
    rect(W / 2 - w / 2, y, w, 18, 'rgba(5,7,14,0.82)');
    rect(W / 2 - w / 2, y, w, 2, rgb(col)); rect(W / 2 - w / 2, y + 16, w, 2, rgb(col));
    text(t, W / 2, y + 5, { align: 'center', font: 'big', color: '#ffd84a', outline: '#3a1a00', shadow: '#000' });
  } else {
    const w = textWidth(t) + 16;
    rect(W / 2 - w / 2, y, w, 13, 'rgba(5,7,14,0.82)');
    rect(W / 2 - w / 2, y, w, 1, '#8a90a8'); rect(W / 2 - w / 2, y + 12, w, 1, '#8a90a8');
    text(t, W / 2, y + 3, { align: 'center', color: '#fff', shadow: '#000' });
  }
}
