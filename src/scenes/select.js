import { W, H, ctx, rect, text, misc, head, panel, rgb, player, bevel, tab, shadow, shadeRgb, ellipse, textWidth } from '../gfx.js';
import { TEAMS } from '../data/teams.js';
import { SPECIES, TYPE_COLORS } from '../data/pokemon.js';
import { getComposite, prebuildTeam } from '../assets.js';
import { drawFieldBackdrop } from '../render/fieldview.js';
import { sfx } from '../audio.js';

export class SelectScene {
  constructor(game, opts) {
    this.game = game; this.opts = opts; this.t = 0;
    this.picks = [0, 1];          // team index for away (P1) / home (P2 or CPU)
    this.step = 0;                // 0 = picking away, 1 = picking home, 2 = done
    this.who = opts.mode === '2p' ? [0, 1] : [0, 0];  // which input slot picks each side
    const n = TEAMS.length;
    if (opts.mode === 'cpu') { this.picks = [Math.floor(Math.random() * n), 0]; this.picks[1] = (this.picks[0] + 1 + Math.floor(Math.random() * (n - 1))) % n; this.step = 2; this.timer = 0.5; }
    this.swing = [0, 0];
  }
  update(input) {
    this.t += 1 / 60;
    if (this.step === 2) {
      this.timer -= 1 / 60;
      if (this.timer <= 0) this.start();
      return;
    }
    const inp = this.opts.mode === '2p' ? input.p(this.who[this.step]) : input.any;
    const n = TEAMS.length;
    if (inp.pressed.left) { this.picks[this.step] = (this.picks[this.step] + n - 1) % n; sfx.menuMove(); this.swing[this.step] = 0.5; }
    if (inp.pressed.right) { this.picks[this.step] = (this.picks[this.step] + 1) % n; sfx.menuMove(); this.swing[this.step] = 0.5; }
    if (inp.pressed.b && this.step === 1) { this.step = 0; sfx.menuMove(); return; }
    if (inp.pressed.b && this.step === 0) { this.game.goto('title'); return; }
    if (inp.pressed.a || inp.pressed.start) {
      sfx.menuSelect();
      this.swing[this.step] = 0.5;
      if (this.step === 0) { this.step = 1; if (this.picks[1] === this.picks[0]) this.picks[1] = (this.picks[0] + 1) % TEAMS.length; }
      else { this.step = 2; this.timer = 0.6; }
    }
    for (let i = 0; i < 2; i++) if (this.swing[i] > 0) this.swing[i] -= 1 / 60;
  }
  start() {
    const away = TEAMS[this.picks[0]], home = TEAMS[this.picks[1]];
    prebuildTeam(away); prebuildTeam(home);
    const controllers = this.opts.mode === '1p' ? ['human0', 'cpu'] : this.opts.mode === '2p' ? ['human0', 'human1'] : ['cpu', 'cpu'];
    this.game.goto('lineup', { away, home, innings: this.opts.innings, controllers });
  }
  draw() {
    drawFieldBackdrop(0, 20, null, 1);
    rect(0, 0, W, H, 'rgba(6,8,24,0.55)');
    text('CHOOSE YOUR TEAMS', W / 2, 5, { align: 'center', font: 'big', color: '#ffd84a', outline: '#3a1a00', shadow: '#000' });
    const labels = [this.opts.mode === 'cpu' ? 'CPU (AWAY)' : 'PLAYER 1 (AWAY)', this.opts.mode === '2p' ? 'PLAYER 2 (HOME)' : 'CPU (HOME)'];
    for (let side = 0; side < 2; side++) {
      const x = 5 + side * 160;
      const team = TEAMS[this.picks[side]];
      const active = this.step === side;
      const col = team.colors.primary;
      bevel(x, 20, 150, 200, 'rgba(10,14,32,0.92)', active ? '#ffd84a' : '#4a5478', active ? '#7a5a10' : '#05070e');
      text(labels[side], x + 75, 24, { align: 'center', color: active ? '#ffd84a' : '#8a90a8' });
      // team banner with crest
      tab(x + 3, 33, 144, 22, col);
      ellipse(x + 15, 44, 8, 8, '#05070e'); ellipse(x + 15, 44, 7, 7, rgb(team.colors.secondary));
      text(team.name[0], x + 15, 41, { align: 'center', color: '#fff', shadow: 'rgba(0,0,0,0.6)' });
      text(team.city.toUpperCase(), x + 86, 35, { align: 'center', color: 'rgba(255,255,255,0.8)', shadow: 'rgba(0,0,0,0.5)' });
      text(team.name.toUpperCase(), x + 86, 44, { align: 'center', color: '#fff', shadow: 'rgba(0,0,0,0.6)', font: 'big' });
      if (active) {
        const bob = Math.sin(this.t * 8) * 1.5;
        text('<', x + 6 - bob, 41, { color: '#fff', shadow: '#000' }); text('>', x + 139 + bob, 41, { color: '#fff', shadow: '#000' });
      }
      // roster
      team.roster.forEach((r, i) => {
        const sp = SPECIES[r.species];
        const y = 60 + i * 14;
        if (i % 2) rect(x + 3, y - 2, 144, 14, 'rgba(255,255,255,0.04)');
        head(r.species, x + 5, y - 3);
        text(`${r.pos}`, x + 24, y + 1, { color: '#8a90a8' });
        text(sp.name, x + 42, y + 1, { color: '#fff' });
        rect(x + 112, y, 32, 2, '#20243a'); rect(x + 112, y, Math.round(sp.power * 0.32), 2, '#ff7a4a');
        rect(x + 112, y + 3, 32, 2, '#20243a'); rect(x + 112, y + 3, Math.round(sp.contact * 0.32), 2, '#5ad66a');
        rect(x + 112, y + 6, 32, 2, '#20243a'); rect(x + 112, y + 6, Math.round(sp.speed * 0.32), 2, '#5aa0ff');
      });
      text(`${this.picks[side] + 1} / ${TEAMS.length}`, x + 75, 190, { align: 'center', color: '#8a90a8' });
      // showcase: leadoff hitter takes a cut
      const comp = getComposite(team.roster[0].species, team);
      const sw = this.swing[side];
      const frame = sw > 0.38 ? 'bat_load' : sw > 0.3 ? 'bat_swing' : sw > 0 ? 'bat_follow' : (Math.floor(this.t * 2) % 3 === 0 ? 'bat_load' : 'bat_stance');
      shadow(x + 122, 216, 10, 3);
      player(comp, frame, x + 122, 216, 1.5, side === 1);
      // crest colours swatch
      rect(x + 6, 200, 10, 10, rgb(col)); rect(x + 18, 200, 10, 10, rgb(team.colors.secondary)); rect(x + 30, 200, 10, 10, rgb(team.colors.pants));
      text('COLORS', x + 6, 212, { color: '#8a90a8' });
    }
    const hint = this.step === 2 ? 'PLAY BALL!' : 'LEFT/RIGHT CHOOSE  A CONFIRM  B BACK';
    rect(0, H - 12, W, 12, 'rgba(5,7,14,0.8)');
    text(hint, 6, H - 9, { color: this.step === 2 ? '#ffd84a' : '#fff', shadow: '#000' });
    rect(236, H - 8, 6, 3, '#ff7a4a'); text('POW', 244, H - 9, { color: '#c8ccd8' });
    rect(262, H - 8, 6, 3, '#5ad66a'); text('CON', 270, H - 9, { color: '#c8ccd8' });
    rect(288, H - 8, 6, 3, '#5aa0ff'); text('SPD', 296, H - 9, { color: '#c8ccd8' });
  }
}
