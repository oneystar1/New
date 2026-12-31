import { W, H, ctx, rect, text, panel, bevel } from '../gfx.js';
import { Match } from '../game/rules.js';
import { Play } from '../game/play.js';
import { drawBatView, project } from '../render/batview.js';
import { drawFieldView, resetCamera } from '../render/fieldview.js';
import { drawHud } from '../render/hud.js';
import { drawFormation } from '../render/formation.js';
import { fx } from '../render/fx.js';
import { timeOfDay } from '../render/stadium.js';
import { sfx } from '../audio.js';

export class GameScene {
  constructor(game, opts) {
    this.game = game;
    this.match = new Match(opts.away, opts.home, { innings: opts.innings, controllers: opts.controllers });
    this.play = new Play(this.match, game.input);
    this.paused = false; this.t = 0; this.overTimer = 0; this.pauseSel = 0;
    this.lastFieldView = false;
    fx.clear();
  }
  update(input) {
    this.t += 1 / 60;
    const any = input.any;
    if (any.pressed.start) { this.paused = !this.paused; sfx.menuSelect(); }
    if (this.paused) {
      if (any.pressed.up || any.pressed.down) { this.pauseSel = 1 - this.pauseSel; sfx.menuMove(); }
      if (any.pressed.a) { if (this.pauseSel === 0) this.paused = false; else this.game.goto('title'); }
      return;
    }
    if (this.play.phase === 'gameover') {
      this.overTimer += 1 / 60;
      if (this.overTimer > 1.5 && (any.pressed.a || any.pressed.start)) this.game.goto('result', { match: this.match });
      if (this.overTimer > 6) this.game.goto('result', { match: this.match });
    }
    this.play.update();
    if (this.play.fieldView && !this.lastFieldView) { resetCamera(); fx.screen.clear(); fx.flash = 0; }
    if (!this.play.fieldView && this.lastFieldView) fx.world.clear();
    this.lastFieldView = this.play.fieldView;
    this.handleEvents();
    fx.update();
    this.play.events.length = 0;
  }
  /** Turn gameplay events into particles, flashes and screen shake. */
  handleEvents() {
    const p = this.play, m = this.match;
    for (const e of p.events) {
      const type = typeof e === 'string' ? e : e.type;
      switch (type) {
        case 'crack': fx.contactWorld(e.x, 0.5, e.y, e.q); break;
        case 'call': { if (e.kind !== 'swing-miss') { const s = project(0, 2.5, -12); fx.mitt(s.sx, s.sy - 8); } if (e.res === 'strikeout') fx.kick(2, 0.15); break; }
        case 'bounce': fx.bounce(e.x, e.z, e.speed); break;
        case 'wall': fx.wallThud(e.x, e.z, e.y); fx.kick(2, 0.15); break;
        case 'catch': fx.catchPop(e.x, e.z, e.y); break;
        case 'slide': fx.slide(e.x, e.z, e.dir); break;
        case 'homerun': fx.fireworks(p.ball.x, p.ball.z); fx.kick(3, 0.3); if (timeOfDay(m) === 2) fx.flashes(0, 0, W, 120, 14); break;
        case 'run': fx.kick(1, 0.1); break;
        case 'gameover': fx.confetti(0, 0, W); break;
      }
    }
  }
  draw() {
    const [ox, oy] = this.play.fieldView ? [0, 0] : fx.offset();
    ctx.save(); ctx.translate(ox, oy);
    if (this.play.phase === 'sidechange') {
      const m = this.match, ft = m.teams[m.fieldingTeam];
      drawFormation(ft, { title: `${ft.city} ${ft.name} TAKE THE FIELD`.toUpperCase(), subtitle: m.inningLabel(), t: this.t, teams: m.teams, tod: timeOfDay(m) });
    } else if (this.play.fieldView) drawFieldView(this.play); else drawBatView(this.play);
    ctx.restore();
    drawHud(this.play);
    if (this.paused) {
      rect(0, 0, W, H, 'rgba(0,0,0,0.55)');
      bevel(W / 2 - 60, 86, 120, 58, '#141a2c');
      text('PAUSED', W / 2, 92, { align: 'center', color: '#ffd84a', font: 'big', shadow: '#000' });
      text('RESUME', W / 2, 112, { align: 'center', color: this.pauseSel === 0 ? '#ffd84a' : '#fff' });
      text('QUIT TO TITLE', W / 2, 124, { align: 'center', color: this.pauseSel === 1 ? '#ffd84a' : '#fff' });
      text('>', W / 2 - 50, 112 + this.pauseSel * 12, { color: '#ffd84a' });
    }
  }
}
