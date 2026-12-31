import { W, H, ctx, rect, text, panel, rgb, head, bevel, tab, player, shadow, miscC, portrait } from '../gfx.js';
import { SPECIES } from '../data/pokemon.js';
import { getComposite } from '../assets.js';
import { drawFieldBackdrop } from '../render/fieldview.js';
import { fx } from '../render/fx.js';
import { sfx } from '../audio.js';

export class ResultScene {
  constructor(game, opts) { this.game = game; this.m = opts.match; this.t = 0; fx.clear(); fx.confetti(0, 10, W); }
  update(input) {
    this.t += 1 / 60;
    const any = input.any;
    if (this.t > 1 && (any.pressed.a || any.pressed.start)) { sfx.menuSelect(); this.game.goto('title'); }
    if (Math.floor(this.t * 2) !== Math.floor((this.t - 1 / 60) * 2)) { fx.confetti(0, 0, W); fx.flashes(0, 0, W, 60, 3); }
    fx.update();
  }
  draw() {
    const m = this.m;
    drawFieldBackdrop(0, 0, m.teams, 2);
    rect(0, 0, W, H, 'rgba(4,6,20,0.5)');
    const win = m.teams[m.winner];
    // winners celebrate on the infield
    const stars = [...win.roster].sort((a, b) => b.order - a.order).slice(0, 5);
    const spots = [[34, 226], [64, 232], [94, 226], [226, 226], [256, 232], [286, 226]];
    stars.forEach((r, i) => {
      const comp = getComposite(r.species, win);
      const [x, y] = spots[i];
      const hop = Math.abs(Math.sin(this.t * 5 + i)) * 6;
      shadow(x, y, 7, 2.5);
      player(comp, (Math.floor(this.t * 4 + i) % 2) ? 'cheer' : 'idle_front', x, y - hop, 1);
    });
    fx.drawScreen();
    text('FINAL', W / 2, 6, { align: 'center', color: '#ffd84a', font: 'big', scale: 2, outline: '#3a1a00', shadow: '#000' });
    tab(W / 2 - 90, 26, 180, 13, win.colors.primary);
    text(`${win.city} ${win.name} WIN!`, W / 2, 29, { align: 'center', color: '#fff', shadow: 'rgba(0,0,0,0.6)' });
    miscC('trophy', W / 2 - 100, 32); miscC('trophy', W / 2 + 100, 32);
    // line score
    const n = Math.max(m.innings, m.lineScore[0].length, m.lineScore[1].length);
    const x0 = 14, y0 = 48, cw = 14;
    bevel(6, y0 - 5, W - 12, 38);
    for (let i = 0; i < n; i++) text(String(i + 1), x0 + 40 + i * cw, y0, { color: '#8a90a8' });
    text('R', x0 + 44 + n * cw, y0, { color: '#ffd84a' }); text('H', x0 + 58 + n * cw, y0, { color: '#ffd84a' });
    for (let t = 0; t < 2; t++) {
      const team = m.teams[t]; const y = y0 + 11 + t * 10;
      tab(x0 - 2, y - 1, 32, 9, team.colors.primary);
      text(team.name.slice(0, 5), x0 + 14, y, { align: 'center', color: '#fff', shadow: 'rgba(0,0,0,0.5)' });
      for (let i = 0; i < n; i++) { const v = m.lineScore[t][i]; text(v === undefined ? '-' : String(v), x0 + 40 + i * cw, y); }
      text(String(m.runs[t]), x0 + 44 + n * cw, y, { color: '#fff' }); text(String(m.hits[t]), x0 + 58 + n * cw, y, { color: '#fff' });
    }
    // top hitters
    const rows = [];
    for (let t = 0; t < 2; t++) m.teams[t].roster.forEach((r, i) => { const s = m.stats[t][i]; rows.push({ team: m.teams[t], species: r.species, s }); });
    rows.sort((a, b) => (b.s.h * 2 + b.s.hr * 3 + b.s.rbi) - (a.s.h * 2 + a.s.hr * 3 + a.s.rbi));
    bevel(6, 88, W - 12, 96);
    text('STARS OF THE GAME', W / 2, 92, { align: 'center', color: '#ffd84a' });
    rows.slice(0, 4).forEach((r, i) => {
      const y = 104 + i * 19;
      if (i % 2) rect(7, y - 2, W - 14, 19, 'rgba(255,255,255,0.04)');
      portrait(r.species, 12, y - 3, r.team.colors.primary);
      text(SPECIES[r.species].name, 36, y + 1, { color: rgb(r.team.colors.primary) });
      text(`${r.s.h}-${r.s.ab}  HR ${r.s.hr}  RBI ${r.s.rbi}  R ${r.s.r}`, 130, y + 1, { color: '#fff' });
    });
    if (Math.floor(this.t * 2) % 2 === 0) text('PRESS A', W / 2, 212, { align: 'center', color: '#fff', shadow: '#000' });
  }
}
