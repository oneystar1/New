import { W, H, ctx, rect, text, misc, miscC, head, panel, rgb, player, bevel, shadow, textWidth } from '../gfx.js';
import { TEAMS } from '../data/teams.js';
import { getComposite } from '../assets.js';
import { drawFieldBackdrop } from '../render/fieldview.js';
import { drawSky, drawCloud, drawLightTower } from '../render/stadium.js';
import { fx } from '../render/fx.js';
import { sfx } from '../audio.js';

const MENU = ['1P VS CPU', '2P VERSUS', 'WATCH CPU VS CPU'];
const INNING_OPTS = [3, 6, 9];

export class TitleScene {
  constructor(game) {
    this.game = game; this.t = 0; this.sel = 0; this.innSel = 0; this.parade = [];
    const picks = [];
    TEAMS.forEach((t, ti) => { picks.push([t, t.roster[0]], [t, t.roster[1]]); });
    for (let i = 0; i < picks.length; i++) this.parade.push({ team: picks[i][0], species: picks[i][1].species, x: i * 46, phase: i * 0.7 });
    fx.clear();
  }
  update(input) {
    this.t += 1 / 60;
    const a = input.any;
    if (a.pressed.up) { this.sel = (this.sel + MENU.length) % (MENU.length + 1); sfx.menuMove(); }
    if (a.pressed.down) { this.sel = (this.sel + 1) % (MENU.length + 1); sfx.menuMove(); }
    if (this.sel === MENU.length && (a.pressed.left || a.pressed.right)) { this.innSel = (this.innSel + (a.pressed.left ? 2 : 1)) % 3; sfx.menuMove(); }
    if (a.pressed.a || a.pressed.start) {
      if (this.sel < MENU.length) {
        sfx.menuSelect();
        const modes = ['1p', '2p', 'cpu'];
        this.game.goto('select', { mode: modes[this.sel], innings: INNING_OPTS[this.innSel] });
      } else { this.innSel = (this.innSel + 1) % 3; sfx.menuMove(); }
    }
    if (Math.floor(this.t * 6) !== Math.floor((this.t - 1 / 60) * 6) && Math.random() < 0.5) fx.flashes(0, 0, W, 40, 1);
    fx.update();
  }
  draw() {
    // night ballpark: the diamond from the overhead view, pushed down so the logo has room
    drawFieldBackdrop(0, -62, null, 2);
    rect(0, 0, W, H, 'rgba(4,6,20,0.35)');
    // sky band and light towers above the stands
    drawSky(ctx, W, 46, 2, 270, 16);
    drawCloud(ctx, 20, 14, 36, 2); drawCloud(ctx, 200, 26, 30, 2);
    rect(0, 44, W, 2, '#2a2e44');
    drawLightTower(ctx, 28, 4, 44, true); drawLightTower(ctx, 292, 4, 44, true);
    fx.drawScreen();
    // logo: extruded bold type on a dark band
    const logoY = 52;
    rect(0, 46, W, 66, 'rgba(4,6,20,0.78)'); rect(0, 46, W, 1, 'rgba(255,255,255,0.12)'); rect(0, 111, W, 1, 'rgba(255,255,255,0.12)');
    const extrude = (str, x, y, scale, color, depth, dark) => {
      for (let i = depth; i > 0; i--) text(str, x, y + i, { align: 'center', font: 'big', scale, color: dark });
      text(str, x, y, { align: 'center', font: 'big', scale, color, outline: '#1a0c00' });
    };
    extrude('POKE', W / 2 - 46, logoY, 2, '#ffd84a', 4, '#7a4a10');
    miscC('pokeball', W / 2 + 36, logoY + 10 + Math.sin(this.t * 4) * 2, 2);
    extrude('BALL PARK', W / 2 + 2, logoY + 24, 2, '#ffffff', 4, '#2a3a8a');
    text('SLUGFEST OF THE KANTO LEAGUE', W / 2, logoY + 46, { align: 'center', color: '#cfe0ff', shadow: '#000' });
    // parade of players jogging across the infield grass
    const laneY = 150;
    for (const p of this.parade) {
      const x = ((p.x + this.t * 30) % (W + 60)) - 30;
      const comp = getComposite(p.species, p.team);
      shadow(x, laneY, 7, 2.5);
      player(comp, 'run' + (1 + Math.floor((this.t * 8 + p.phase) % 4)), x, laneY, 1, true);
    }
    // menu
    bevel(W / 2 - 78, 160, 156, 66, 'rgba(10,14,32,0.9)');
    MENU.forEach((mi, i) => text(mi, W / 2, 167 + i * 12, { align: 'center', color: this.sel === i ? '#ffd84a' : '#fff' }));
    text(`INNINGS: ${INNING_OPTS[this.innSel]}`, W / 2, 167 + 3 * 12, { align: 'center', color: this.sel === MENU.length ? '#ffd84a' : '#c8ccd8' });
    const cy = 167 + this.sel * 12;
    miscC('ball6', W / 2 - 64 + Math.sin(this.t * 8) * 1.5, cy + 3);
    if (Math.floor(this.t * 2) % 2 === 0) text('PRESS A / ENTER', W / 2, 230, { align: 'center', color: '#fff', shadow: '#000' });
  }
}
