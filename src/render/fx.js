// Particle effects. Two pools: screen-space particles (batting view, menus)
// and world-space particles (field view, projected by the field camera).
import { ctx, misc, miscC, rect, ellipse, rgb, W, H } from '../gfx.js';
import { TYPE_COLORS } from '../data/pokemon.js';

const DT = 1 / 60;

class Pool {
  constructor() { this.list = []; }
  add(p) { this.list.push(Object.assign({ life: 0.5, age: 0, vx: 0, vy: 0, vz: 0, g: 0, size: 2, kind: 'dot', color: '#fff', alpha: 1 }, p)); }
  update() {
    for (const p of this.list) {
      p.age += DT; p.x += p.vx * DT; p.y += p.vy * DT; if (p.z !== undefined) p.z += p.vz * DT;
      p.vy += p.g * DT;
      if (p.floor !== undefined && p.y > p.floor && p.g) { p.y = p.floor; p.vy *= -0.3; p.vx *= 0.6; }
      if (p.drag) { p.vx *= p.drag; p.vy *= p.drag; p.vz *= p.drag; }
    }
    this.list = this.list.filter(p => p.age < p.life);
  }
  clear() { this.list.length = 0; }
}

function drawParticle(p, sx, sy) {
  const f = 1 - p.age / p.life;
  ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * (p.fade === false ? 1 : f * 1.5)));
  switch (p.kind) {
    case 'dot': rect(sx - p.size / 2, sy - p.size / 2, p.size, p.size, p.color); break;
    case 'ring': ctx.strokeStyle = p.color; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(sx, sy, p.size * (1 - f) + 2, (p.size * (1 - f) + 2) * (p.squash || 1), 0, 0, Math.PI * 2); ctx.stroke(); break;
    case 'spark': miscC(f > 0.5 ? 'spark' : 'spark_s', sx, sy); break;
    case 'dust': miscC(f > 0.66 ? 'dust1' : f > 0.33 ? 'dust2' : 'dust3', sx, sy); break;
    case 'flame': miscC(Math.floor(p.age * 20) % 2 ? 'flame1' : 'flame2', sx, sy); break;
    case 'sprite': miscC(p.sprite, sx, sy); break;
    case 'confetti': rect(sx, sy, 2, Math.floor(p.age * 10) % 2 ? 1 : 3, p.color); break;
    case 'firework': {
      rect(sx - 1, sy - 1, 2, 2, p.color);
      if (f > 0.6) rect(sx - 2, sy - 2, 4, 4, p.color);
      break;
    }
    case 'streak': {
      ctx.strokeStyle = p.color; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - p.vx * 0.05, sy - p.vy * 0.05); ctx.stroke(); break;
    }
  }
  ctx.globalAlpha = 1;
}

export const fx = {
  screen: new Pool(),
  world: new Pool(),
  shake: 0, shakeT: 0, flash: 0,
  update() {
    this.screen.update(); this.world.update();
    if (this.shakeT > 0) this.shakeT -= DT; else this.shake = 0;
    if (this.flash > 0) this.flash -= DT * 3;
  },
  clear() { this.screen.clear(); this.world.clear(); this.shake = 0; this.flash = 0; },
  /** Screen offset for camera shake this frame. */
  offset() {
    if (this.shakeT <= 0) return [0, 0];
    const a = this.shake * Math.min(1, this.shakeT * 4);
    return [Math.round((Math.random() * 2 - 1) * a), Math.round((Math.random() * 2 - 1) * a)];
  },
  kick(amount = 3, time = 0.2) { this.shake = Math.max(this.shake, amount); this.shakeT = Math.max(this.shakeT, time); },
  drawScreen() { for (const p of this.screen.list) drawParticle(p, p.x, p.y); if (this.flash > 0) { rect(0, 0, W, H, `rgba(255,255,255,${Math.min(0.6, this.flash)})`); } },
  /** proj(x, z, y) -> {sx, sy} */
  drawWorld(proj) {
    for (const p of this.world.list) { const s = proj(p.x, p.z, p.y); drawParticle(p, s.sx, s.sy); }
  },

  // ---------------------------------------------------------------- recipes (screen space)
  /** Bat-on-ball burst at the contact point. */
  contact(sx, sy, quality = 0.7) {
    const n = 6 + Math.round(quality * 10);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 120 * quality;
      this.screen.add({ x: sx, y: sy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, g: 300, life: 0.25 + Math.random() * 0.3, kind: Math.random() < 0.4 ? 'spark' : 'dot', size: 2, color: ['#fff', '#ffe68a', '#ffb347'][i % 3] });
    }
    this.screen.add({ x: sx, y: sy, kind: 'ring', size: 14, life: 0.25, color: '#fff' });
    if (quality > 0.85) { this.flash = 0.35; this.screen.add({ x: sx, y: sy, kind: 'ring', size: 26, life: 0.35, color: '#ffe68a' }); }
    this.kick(1 + quality * 4, 0.18);
  },
  /** Mitt pop when the catcher takes a pitch. */
  mitt(sx, sy) {
    this.screen.add({ x: sx, y: sy, kind: 'ring', size: 8, life: 0.18, color: 'rgba(255,255,255,0.8)' });
    for (let i = 0; i < 4; i++) this.screen.add({ x: sx, y: sy, vx: (Math.random() - 0.5) * 50, vy: -20 - Math.random() * 30, g: 200, life: 0.3, kind: 'dot', size: 1, color: '#e8dcc0' });
  },
  /** Type-coloured trail behind a special pitch. */
  pitchTrail(sx, sy, def, z) {
    const col = rgb(TYPE_COLORS[def.type] || [255, 255, 255]);
    const big = z > 30;
    switch (def.special) {
      case 'flame': this.screen.add({ x: sx + (Math.random() - 0.5) * 4, y: sy, vy: -25, vx: (Math.random() - 0.5) * 20, life: 0.3, kind: big ? 'flame' : 'dot', size: 2, color: '#ff8a3a' }); break;
      case 'bubble': this.screen.add({ x: sx + (Math.random() - 0.5) * 8, y: sy + (Math.random() - 0.5) * 6, vy: -18, life: 0.5, kind: 'sprite', sprite: 'bubble' }); break;
      case 'vine': this.screen.add({ x: sx + (Math.random() - 0.5) * 8, y: sy, vy: 10, vx: (Math.random() - 0.5) * 30, life: 0.45, kind: 'sprite', sprite: 'leaf' }); break;
      case 'thunder': this.screen.add({ x: sx + (Math.random() - 0.5) * 10, y: sy + (Math.random() - 0.5) * 10, life: 0.12, kind: 'sprite', sprite: 'bolt', fade: false }); break;
      case 'shadow': this.screen.add({ x: sx + (Math.random() - 0.5) * 6, y: sy, vy: -8, life: 0.5, kind: 'sprite', sprite: 'smoke' }); break;
      case 'rockslide': case 'dig': this.screen.add({ x: sx, y: sy, vx: (Math.random() - 0.5) * 40, vy: -20, g: 160, life: 0.4, kind: 'sprite', sprite: 'pebble' }); break;
      default: this.screen.add({ x: sx, y: sy, life: 0.2, kind: 'dot', size: 2, color: col });
    }
  },
  /** Called-strike / ball flourish on the zone. */
  zoneFlash(sx, sy, color) { this.screen.add({ x: sx, y: sy, kind: 'ring', size: 10, life: 0.3, color }); },

  // ---------------------------------------------------------------- recipes (world space; x,z feet, y height)
  /** Bat-on-ball burst at the plate, seen in the field view the frame after contact. */
  contactWorld(x, z, y, quality = 0.7) {
    const n = 6 + Math.round(quality * 10);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 20 + Math.random() * 60 * quality;
      this.world.add({ x, z, y, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: 10 + Math.random() * 30, g: -90, life: 0.3 + Math.random() * 0.3, kind: Math.random() < 0.5 ? 'spark' : 'dot', size: 2, color: ['#fff', '#ffe68a', '#ffb347'][i % 3] });
    }
    this.world.add({ x, z, y, kind: 'ring', size: 14, life: 0.3, color: '#fff', squash: 0.6 });
    if (quality > 0.85) this.world.add({ x, z, y, kind: 'ring', size: 26, life: 0.4, color: '#ffe68a', squash: 0.6 });
    this.kick(1 + quality * 4, 0.2);
  },
  bounce(x, z, speed = 30) {
    const n = 3 + Math.min(5, Math.round(speed / 20));
    for (let i = 0; i < n; i++) this.world.add({ x: x + (Math.random() - 0.5) * 2, z: z + (Math.random() - 0.5) * 2, y: 0, vy: 6 + Math.random() * 8, vx: (Math.random() - 0.5) * 10, vz: (Math.random() - 0.5) * 10, g: -14, life: 0.4, kind: 'dust', alpha: 0.8 });
  },
  slide(x, z, dir = 1) {
    for (let i = 0; i < 8; i++) this.world.add({ x: x - dir * Math.random() * 6, z: z + (Math.random() - 0.5) * 4, y: Math.random() * 2, vy: 4 + Math.random() * 6, vx: -dir * (10 + Math.random() * 20), vz: (Math.random() - 0.5) * 8, g: -10, life: 0.5 + Math.random() * 0.3, kind: 'dust', alpha: 0.9 });
  },
  wallThud(x, z, y) {
    for (let i = 0; i < 6; i++) this.world.add({ x, z, y, vx: (Math.random() - 0.5) * 40, vy: (Math.random()) * 20, vz: -10 - Math.random() * 20, g: -40, life: 0.4, kind: 'dot', size: 2, color: '#fff' });
  },
  catchPop(x, z, y) {
    this.world.add({ x, z, y: y + 2, kind: 'ring', size: 8, life: 0.25, color: '#fff' });
    for (let i = 0; i < 5; i++) this.world.add({ x, z, y: y + 2, vx: (Math.random() - 0.5) * 30, vy: 10 + Math.random() * 15, vz: (Math.random() - 0.5) * 30, g: -50, life: 0.35, kind: 'spark' });
  },
  /** Fireworks over the stands plus confetti. */
  fireworks(x, z) {
    const cols = ['#ff5a4a', '#ffd84a', '#5ad66a', '#5aa0ff', '#ff8ad8', '#fff'];
    for (let b = 0; b < 3; b++) {
      const bx = x + (Math.random() - 0.5) * 160, bz = z + 60 + Math.random() * 60, by = 90 + Math.random() * 50;
      const col = cols[Math.floor(Math.random() * cols.length)];
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * Math.PI * 2, s = 20 + Math.random() * 50;
        this.world.add({ x: bx, z: bz, y: by, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: (Math.random() - 0.5) * 20, g: -25, life: 0.9 + Math.random() * 0.5, kind: 'firework', color: col, drag: 0.985 });
      }
    }
  },
  confetti(sx, sy, w) {
    const cols = ['#ff5a4a', '#ffd84a', '#5ad66a', '#5aa0ff', '#ff8ad8', '#fff'];
    for (let i = 0; i < 40; i++) this.screen.add({ x: sx + Math.random() * w, y: sy - Math.random() * 40, vx: (Math.random() - 0.5) * 30, vy: 20 + Math.random() * 40, life: 2 + Math.random() * 2, kind: 'confetti', color: cols[i % cols.length], fade: false });
  },
  /** Camera flashes twinkling in the crowd (big moments at night). */
  flashes(x0, y0, w, h, n = 10) {
    for (let i = 0; i < n; i++) this.screen.add({ x: x0 + Math.random() * w, y: y0 + Math.random() * h, life: 0.1 + Math.random() * 0.4, kind: 'dot', size: 2, color: '#fff', fade: false });
  },
};
