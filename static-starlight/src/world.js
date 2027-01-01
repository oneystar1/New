// The explorable world: builds a 3D scene from a tile map, moves the party, runs NPCs, roaming enemies, warps and triggers.
import { THREE, Builder, TexBuilder, TEX, makeChar, makeActor, makeEnemy, animChar, view, onResize, rng, disposeScene } from './gfx.js';
import { PROPS, building, chest as chestModel } from './props.js';
import { input } from './input.js';
import { MAPS } from './maps.js';
import { CHARS } from './data.js';

const T = {
  '.': {}, ',': { g: 'flowers' }, ':': { g: 'path' }, '=': { g: 'road' }, '-': { g: 'walk' }, '~': { g: 'water', solid: 1 },
  '_': { g: 'wood' }, 'c': { g: 'carpet' }, 'q': { g: 'tile' }, 'd': { g: 'mat' },
  'W': { wall: 1, solid: 1 }, '#': { cliff: 1, solid: 1 }, ' ': { void: 1, solid: 1 },
  'T': { p: 'tree', solid: 1 }, 'P': { p: 'pine', solid: 1 }, 't': { p: 'bush', solid: 1 }, 'R': { p: 'rock', solid: 1 }, 'F': { p: 'fence', solid: 1 },
  'L': { p: 'lamp', solid: 1 }, 'M': { p: 'mailbox', solid: 1 }, 'S': { p: 'sign', solid: 1 }, 'n': { p: 'bench', solid: 1 },
  'b': { p: 'bed', solid: 1 }, 'k': { p: 'shelf', solid: 1 }, 'o': { p: 'table', solid: 1 }, 'p': { p: 'phone', solid: 1 }, 'u': { p: 'couch', solid: 1 },
  'f': { p: 'fridge', solid: 1 }, 'x': { p: 'counter', solid: 1 }, 'e': { p: 'workbench', solid: 1 }, 'r': { p: 'register', solid: 1 }, 'A': { solid: 1 },
};
const LIGHTS = {
  night: { bg: 0x0a0d24, sky: 0x8090e0, gnd: 0x3a3060, hemi: 2.5, sun: 0xa8b8ff, sunI: 1.7 },
  day: { bg: 0x7cc4ea, sky: 0xffffff, gnd: 0x8a7a5a, hemi: 2.3, sun: 0xfff0d0, sunI: 2.6 },
  dawn: { bg: 0xf0a070, sky: 0xffd0b0, gnd: 0x5a4a6a, hemi: 2.1, sun: 0xffb070, sunI: 2.4 },
  indoor: { bg: 0x08060f, sky: 0xffe8c8, gnd: 0x4a3a2a, hemi: 2.3, sun: 0xfff4e0, sunI: 1.4 },
};
const DIRS = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
const ROT = { down: 0, right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2 };
const PITCH = 52 * Math.PI / 180, R = 0.27;

export const world = {
  scene: null, camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200), id: null, map: null, g: null,
  player: null, followers: [], actors: [], roamers: [], chests: [], trail: [],
  locked: 0, grace: 0, time: 0, cam: new THREE.Vector3(), viewW: 12, viewH: 9, sun: null,

  init(g) { this.g = g; onResize(() => this.fitCamera()); },

  fitCamera() {
    let H = 9.5, W = H * view.aspect;
    if (W < 9) { W = 9; H = W / view.aspect; }
    this.viewW = W; this.viewH = H;
    const c = this.camera; c.left = -W / 2; c.right = W / 2; c.top = H / 2; c.bottom = -H / 2; c.updateProjectionMatrix();
  },

  // Runs a script with the world frozen.
  async run(fn) { this.locked++; try { return await fn(this.g); } finally { this.locked--; this.grace = Math.max(this.grace, 0.8); } },

  solid(tx, ty) {
    const m = this.map; if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return true;
    return m.grid[ty][tx];
  },
  blocked(x, y, self) {
    for (let ty = Math.floor(y - R); ty <= Math.floor(y + R); ty++) for (let tx = Math.floor(x - R); tx <= Math.floor(x + R); tx++) if (this.solid(tx, ty)) return true;
    for (const a of this.actors) if (a !== self && a.solid && Math.hypot(a.x - x, a.y - y) < 0.62) return true;
    return false;
  },

  load(id, x, y, dir = 'down') {
    const g = this.g, f = g.s.flags, def = MAPS[id];
    if (this.scene) disposeScene(this.scene);
    const scene = this.scene = new THREE.Scene(), rows = def.rows, h = rows.length, w = rows[0].length;
    const m = this.map = { def, w, h, grid: rows.map(r => [...r].map(ch => !!(T[ch] || T['.']).solid)) };
    this.id = id; g.s.map = id;
    const L = LIGHTS[typeof def.light === 'function' ? def.light(f) : def.light];
    scene.background = new THREE.Color(L.bg);
    scene.add(new THREE.HemisphereLight(L.sky, L.gnd, L.hemi));
    const sun = this.sun = new THREE.DirectionalLight(L.sun, L.sunI);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.003;
    const sc = sun.shadow.camera; sc.left = -15; sc.right = 15; sc.top = 15; sc.bottom = -15; sc.near = 1; sc.far = 60;
    scene.add(sun, sun.target);

    // ground, walls and props
    const tb = new TexBuilder(), pb = new Builder(), rnd = rng(w * 131 + h * 17 + id.length);
    const baseG = def.floor || 'grass', at = (xx, yy) => (yy >= 0 && yy < h && xx >= 0 && xx < w ? rows[yy][xx] : ' ');
    const groundOf = (xx, yy) => {
      const t = T[at(xx, yy)] || T['.']; if (t.g) return t.g;
      if (t.p && !def.floor) { const n = T[at(xx - 1, yy)] || {}, e = T[at(xx + 1, yy)] || {}; if (n.g && n.g !== 'water' && n.g === e.g) return n.g; }
      return baseG;
    };
    for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) {
      const ch = rows[ty][tx], t = T[ch] || T['.']; const r1 = rnd();
      if (t.void) continue;
      if (t.wall) { const low = (T[at(tx, ty + 1)] || {}).void || ty === h - 1; tb.block(tx, ty, low ? 0.3 : 1.5, TEX.wall, TEX.walltop); continue; }
      if (t.cliff) { tb.block(tx, ty, 1.1 + ((tx * 7 + ty * 3) % 3) * 0.12, TEX.cliff, TEX.clifftop); continue; }
      let gname = groundOf(tx, ty);
      if (gname === 'grass' && r1 > 0.7) gname = 'grass2';
      tb.top(tx, ty, tx + 1, ty + 1, gname === 'water' ? -0.08 : 0, TEX[gname]);
      if (ch === '=' && at(tx, ty + 1) === '=' && tx % 2 === 0) pb.box(tx + .5, 0.005, ty + 1, .5, .012, .07, 0xe8d060);
      if (t.p) PROPS[t.p](pb, tx + .5, ty + .5, rnd, { v: at(tx, ty - 1) === 'F' || at(tx, ty + 1) === 'F' });
    }
    for (const B of def.buildings || []) { building(pb, B); for (let yy = B.y; yy < B.y + B.h; yy++) for (let xx = B.x; xx < B.x + B.w; xx++) m.grid[yy][xx] = true; }
    for (const P of def.props || []) { PROPS[P.p](pb, P.x, P.y, rnd, {}); }
    scene.add(tb.mesh(), pb.mesh());

    // chests
    this.chests = [];
    for (const c of def.chests || []) {
      const open = !!f['c_' + c.id], b = new Builder(); chestModel(b, open);
      const mesh = b.mesh(); mesh.position.set(c.x + .5, 0, c.y + .5); scene.add(mesh);
      m.grid[c.y][c.x] = true; this.chests.push({ def: c, mesh });
    }

    // actors
    this.actors = [];
    for (const n of def.npcs || []) {
      if (n.when && !n.when(f)) continue;
      const a = { def: n, x: n.x + .5, y: n.y + .5, dir: n.dir || 'down', solid: true, obj: makeActor(n.look), moving: false };
      this.actors.push(a); scene.add(a.obj);
    }
    // party
    this.trail = [];
    const mk = cid => { const o = makeChar(CHARS[cid].look); scene.add(o); return o; };
    this.player = { x, y, dir, obj: mk(g.s.party[0]), moving: false };
    this.followers = g.s.party.slice(1).map(cid => ({ x, y, dir, obj: mk(cid), moving: false }));
    // roaming enemies
    this.roamers = [];
    (def.roamers || []).forEach((r, i) => {
      if (r.once && f['r_' + r.once]) return;
      const obj = makeEnemy(r.group[0]); obj.scale.setScalar(r.scale || 0.72); scene.add(obj);
      this.roamers.push({ def: r, i, x: r.x + .5, y: r.y + .5, hx: r.x + .5, hy: r.y + .5, tx: r.x + .5, ty: r.y + .5, t: Math.random() * 2, stun: 0, obj });
    });
    this.grace = 1.2;
    this.cam.set(x, 0, y); this.clampCam(); this.sync(0);
    if (def.music) g.music(typeof def.music === 'function' ? def.music(f) : def.music);
  },

  reload() { const p = this.player; this.load(this.id, p.x, p.y, p.dir); },

  clampCam() {
    const m = this.map, c = this.cam, hw = this.viewW / 2, hd = this.viewH / Math.sin(PITCH) / 2;
    c.x = m.w <= this.viewW ? m.w / 2 : Math.min(Math.max(c.x, hw), m.w - hw);
    const lo = hd - 0.6, hi = m.h - hd + 1.2;
    c.z = lo >= hi ? m.h / 2 + 0.3 : Math.min(Math.max(c.z, lo), hi);
  },

  update(dt) {
    const g = this.g, p = this.player, m = this.map;
    this.grace = Math.max(0, this.grace - dt); g.s.time += dt;
    // movement
    let dx = input.ax, dy = input.ay; const mag = Math.hypot(dx, dy);
    p.moving = mag > 0.2;
    if (p.moving) {
      p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      const sp = (input.run ? 5.4 : 3.5) * dt;
      const nx = p.x + dx * sp, ny = p.y + dy * sp;
      const bx = this.blocked(nx, p.y, p), by = this.blocked(p.x, ny, p);
      if (!bx) p.x = nx;
      if (!by) p.y = ny;
      // doorway assist: pushing at an opening while slightly off-centre slides you into it
      if (bx && Math.abs(dx) > 0.3 && !this.solid(Math.floor(p.x + Math.sign(dx) * (R + 0.15)), Math.floor(p.y))) {
        const c = Math.floor(p.y) + .5, y2 = p.y + Math.sign(c - p.y) * Math.min(Math.abs(c - p.y), sp); if (!this.blocked(p.x, y2, p)) p.y = y2;
      }
      if (by && Math.abs(dy) > 0.3 && !this.solid(Math.floor(p.x), Math.floor(p.y + Math.sign(dy) * (R + 0.15)))) {
        const c = Math.floor(p.x) + .5, x2 = p.x + Math.sign(c - p.x) * Math.min(Math.abs(c - p.x), sp); if (!this.blocked(x2, p.y, p)) p.x = x2;
      }
      const last = this.trail[this.trail.length - 1];
      if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 0.08) { this.trail.push({ x: p.x, y: p.y, dir: p.dir }); if (this.trail.length > 120) this.trail.shift(); }
    }
    this.followers.forEach((fo, k) => {
      const t = this.trail[this.trail.length - 1 - Math.round(0.8 * (k + 1) / 0.08)];
      fo.moving = false;
      if (t && Math.hypot(t.x - fo.x, t.y - fo.y) > 0.02) { fo.moving = p.moving; fo.x += (t.x - fo.x) * Math.min(1, dt * 14); fo.y += (t.y - fo.y) * Math.min(1, dt * 14); fo.dir = t.dir; }
    });
    const tx = Math.floor(p.x), ty = Math.floor(p.y);
    // warps
    for (const wp of m.def.warps || []) {
      if (tx < wp.x || tx >= wp.x + (wp.w || 1) || ty < wp.y || ty >= wp.y + (wp.h || 1)) continue;
      if (wp.dir && !(p.moving && p.dir === wp.dir)) continue;
      this.run(async () => {
        if (wp.cond && !(await wp.cond(g))) { const d = DIRS[wp.dir || p.dir]; p.x -= d[0] * 0.35; p.y -= d[1] * 0.35; return; }
        await g.warp(wp.to, wp.tx + .5, wp.ty + .5, wp.face || p.dir, wp.dir ? 'door' : null);
      });
      return;
    }
    // triggers
    for (const tr of m.def.triggers || []) {
      if (tx < tr.x || tx >= tr.x + tr.w || ty < tr.y || ty >= tr.y + tr.h) continue;
      if (tr.when && !tr.when(g.s.flags)) continue;
      this.run(tr.run); return;
    }
    // roaming enemies
    for (const r of this.roamers) {
      const d = Math.hypot(p.x - r.x, p.y - r.y);
      if (r.stun > 0) { r.stun -= dt; r.obj.visible = Math.floor(r.stun * 8) % 2 === 0; continue; }
      r.obj.visible = true;
      let sp = 1.0;
      if (d < 4.6 && this.grace <= 0) { r.tx = p.x; r.ty = p.y; sp = r.def.speed || 2.5; }
      else { r.t -= dt; if (r.t <= 0) { r.t = 1.5 + Math.random() * 2.5; r.tx = r.hx + (Math.random() - .5) * 4; r.ty = r.hy + (Math.random() - .5) * 4; } }
      const ddx = r.tx - r.x, ddy = r.ty - r.y, dd = Math.hypot(ddx, ddy);
      if (dd > 0.1) {
        const nx = r.x + ddx / dd * sp * dt, ny = r.y + ddy / dd * sp * dt;
        if (!this.solidBox(nx, r.y)) r.x = nx; if (!this.solidBox(r.x, ny)) r.y = ny;
        r.obj.rotation.y = Math.atan2(ddx, ddy);
      }
      if (d < 0.68 && this.grace <= 0) {
        this.run(async () => {
          const res = await g.battle(r.def.group, { roamer: true });
          if (res === 'win') { if (r.def.once) g.s.flags['r_' + r.def.once] = 1; this.scene.remove(r.obj); this.roamers = this.roamers.filter(o => o !== r); }
          else if (res === 'flee') r.stun = 3.5;
        });
        return;
      }
    }
    // talk / inspect / menu
    if (input.confirm()) this.interact();
    else if (input.pressed('menu')) this.run(g.pause);
    else if (input.pressed('x')) this.run(g.items);
  },
  solidBox(x, y) { const r = 0.3; return this.solid(Math.floor(x - r), Math.floor(y - r)) || this.solid(Math.floor(x + r), Math.floor(y - r)) || this.solid(Math.floor(x - r), Math.floor(y + r)) || this.solid(Math.floor(x + r), Math.floor(y + r)); },

  interact() {
    const g = this.g, p = this.player, d = DIRS[p.dir], fx = p.x + d[0] * 0.6, fy = p.y + d[1] * 0.6;
    let best = null, bd = 0.85;
    for (const a of this.actors) { if (!a.def.talk) continue; const dist = Math.hypot(a.x - fx, a.y - fy); if (dist < bd) { bd = dist; best = a; } }
    if (best) {
      if (!best.def.model && !best.def.look?.model && !best.def.still) { const ax = p.x - best.x, ay = p.y - best.y; best.dir = Math.abs(ax) > Math.abs(ay) ? (ax > 0 ? 'right' : 'left') : (ay > 0 ? 'down' : 'up'); }
      this.run(best.def.talk); return;
    }
    const tx = Math.floor(p.x + d[0] * 0.75), ty = Math.floor(p.y + d[1] * 0.75), key = tx + ',' + ty, def = this.map.def;
    const ch = this.chests.find(c => c.def.x === tx && c.def.y === ty);
    if (ch) { this.run(() => g.openChest(ch)); return; }
    if (def.interact && def.interact[key]) { this.run(def.interact[key]); return; }
    const c = (def.rows[ty] || '')[tx];
    if (c === 'M') this.run(g.mailbox);
    else if (def.inspect && def.inspect[c]) this.run(def.inspect[c]);
  },

  setChestOpen(ch) {
    this.scene.remove(ch.mesh); ch.mesh.geometry.dispose();
    const b = new Builder(); chestModel(b, true); ch.mesh = b.mesh(); ch.mesh.position.set(ch.def.x + .5, 0, ch.def.y + .5); this.scene.add(ch.mesh);
  },

  // Animation and camera; runs every frame, even while a script has the world locked.
  sync(dt) {
    this.time += dt;
    const p = this.player; if (!p) return;
    const place = a => { a.obj.position.set(a.x, 0, a.y); const tr = ROT[a.dir], cur = a.obj.rotation.y; let df = tr - cur; while (df > Math.PI) df -= Math.PI * 2; while (df < -Math.PI) df += Math.PI * 2; a.obj.rotation.y = cur + df * Math.min(1, dt * 16 || 1); animChar(a.obj, dt, a.moving && !this.locked, this.time); };
    place(p); this.followers.forEach(place);
    for (const a of this.actors) { if (a.obj.userData.legL) place(a); else { a.obj.position.set(a.x, 0, a.y); if (a.obj.userData.anim) a.obj.userData.anim(this.time); } }
    for (const r of this.roamers) { r.obj.position.set(r.x, 0, r.y); r.obj.userData.anim(this.time); }
    const k = dt ? Math.min(1, dt * 7) : 1;
    this.cam.x += (p.x - this.cam.x) * k; this.cam.z += (p.y - this.cam.z) * k; this.clampCam();
    const c = this.camera, px = this.viewH / view.h;       // snap to the pixel grid to stop shimmer
    const cx = Math.round(this.cam.x / px) * px, cz = Math.round(this.cam.z / (px / Math.sin(PITCH))) * (px / Math.sin(PITCH));
    c.position.set(cx, Math.sin(PITCH) * 40, cz + Math.cos(PITCH) * 40); c.lookAt(cx, 0, cz);
    this.sun.position.set(cx + 7, 16, cz + 6); this.sun.target.position.set(cx, 0, cz); this.sun.target.updateMatrixWorld();
  },
};
