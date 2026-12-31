// Rendering core: low-resolution WebGL target scaled up with hard pixels, banded (toon) lighting,
// a vertex-colour mesh builder for chunky low-poly models and a procedural 16px texture atlas.
import * as THREE from '../vendor/three.module.min.js';
export { THREE };

export const view = { w: 400, h: 300, aspect: 4 / 3 };
export let renderer = null;
const hooks = [];
export const onResize = f => { hooks.push(f); if (renderer) f(); };

export function initRenderer(canvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.BasicShadowMap;
  resize();
  addEventListener('resize', resize);
  addEventListener('orientationchange', () => setTimeout(resize, 200));
}
export function resize() {
  const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight);
  const s = 300 / Math.min(w, h);            // the short side is always 300 internal pixels
  view.w = Math.min(800, Math.round(w * s)); view.h = Math.min(800, Math.round(h * s));
  view.aspect = w / h;
  renderer.setPixelRatio(1); renderer.setSize(view.w, view.h, false);
  hooks.forEach(f => f());
}

export function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ---------- materials
const ramp = new THREE.DataTexture(new Uint8Array([105, 165, 222, 255]), 4, 1, THREE.RedFormat);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
export const vcMat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
export const newVcMat = () => new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, transparent: true });

// ---------- vertex-colour builder
const nonIdx = g => (g.index ? g.toNonIndexed() : g);
const GEO = {
  box: nonIdx(new THREE.BoxGeometry(1, 1, 1)),
  cone: nonIdx(new THREE.ConeGeometry(0.5, 1, 6)),
  cyl: nonIdx(new THREE.CylinderGeometry(0.5, 0.5, 1, 8)),
  pyr: nonIdx(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4)),
  sph: nonIdx(new THREE.IcosahedronGeometry(0.5, 1)),
};
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _v = new THREE.Vector3(), _c = new THREE.Color();
export class Builder {
  constructor() { this.pos = []; this.col = []; }
  add(geo, x, y, z, sx, sy, sz, color, ry = 0, rx = 0, rz = 0) {
    _e.set(rx, ry, rz); _q.setFromEuler(_e); _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
    const p = geo.attributes.position; _c.set(color);
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i).applyMatrix4(_m);
      this.pos.push(_v.x, _v.y, _v.z); this.col.push(_c.r, _c.g, _c.b);
    }
    return this;
  }
  // y is always the bottom of the shape
  box(x, y, z, w, h, d, color, ry = 0, rx = 0, rz = 0) { return this.add(GEO.box, x, y + h / 2, z, w, h, d, color, ry, rx, rz); }
  cone(x, y, z, r, h, color) { return this.add(GEO.cone, x, y + h / 2, z, r * 2, h, r * 2, color); }
  cyl(x, y, z, r, h, color, rx = 0, rz = 0) { return this.add(GEO.cyl, x, y + h / 2, z, r * 2, h, r * 2, color, 0, rx, rz); }
  pyr(x, y, z, w, h, d, color) { return this.add(GEO.pyr, x, y + h / 2, z, w, h, d, color); }
  sph(x, y, z, r, color, sy = 1, sx = 1, sz = 1) { return this.add(GEO.sph, x, y, z, r * 2 * sx, r * 2 * sy, r * 2 * sz, color); }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeVertexNormals();
    return g;
  }
  mesh(mat = vcMat) { const m = new THREE.Mesh(this.geometry(), mat); m.castShadow = true; m.receiveShadow = true; return m; }
}

// ---------- texture atlas (8x8 cells of 16px, drawn in code)
const N = 8, CELL = 16;
export const TEX = { grass: 0, grass2: 1, flowers: 2, path: 3, road: 4, walk: 5, water: 6, wood: 7, carpet: 8, tile: 9, wall: 10, walltop: 11, cliff: 12, clifftop: 13, mat: 14, dark: 15 };
function makeAtlas() {
  const cv = document.createElement('canvas'); cv.width = cv.height = N * CELL;
  const ctx = cv.getContext('2d'); const r = rng(1317);
  const cell = (i, fn) => { ctx.save(); ctx.translate((i % N) * CELL, (i >> 3) * CELL); fn(); ctx.restore(); };
  const px = (x, y, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const speck = (base, cols, n) => { px(0, 0, base, 16, 16); for (let i = 0; i < n; i++) px(r() * 16 | 0, r() * 16 | 0, cols[r() * cols.length | 0]); };
  cell(TEX.grass, () => { speck('#4f9a4a', ['#5fb057', '#3f8440', '#58a650'], 46); });
  cell(TEX.grass2, () => { speck('#4f9a4a', ['#5fb057', '#3f8440'], 30); for (let i = 0; i < 5; i++) { const x = r() * 15 | 0, y = 2 + r() * 12 | 0; px(x, y, '#2f6e35', 1, 2); px(x + 1, y - 1, '#6cc063'); } });
  cell(TEX.flowers, () => { speck('#4f9a4a', ['#5fb057', '#3f8440'], 30); [['#f6e05e', 3, 4], ['#f7a8c8', 10, 3], ['#ffffff', 6, 11], ['#f6e05e', 12, 12], ['#c9a0ff', 2, 13]].forEach(([c, x, y]) => { px(x, y, c, 2, 2); px(x, y + 2, '#2f6e35'); }); });
  cell(TEX.path, () => { speck('#c9a66b', ['#b8935a', '#d8b97f', '#a98450'], 50); });
  cell(TEX.road, () => { speck('#4a4a5c', ['#54546a', '#40404e'], 40); });
  cell(TEX.walk, () => { speck('#a9a9b8', ['#b6b6c4', '#9c9cab'], 30); px(0, 0, '#85859a', 16, 1); px(0, 0, '#85859a', 1, 16); px(8, 8, '#9696a8', 1, 8); });
  cell(TEX.water, () => { px(0, 0, '#3a78c9', 16, 16); [[2, 3, 5], [9, 7, 4], [1, 11, 4], [10, 13, 5], [7, 1, 3]].forEach(([x, y, w]) => { px(x, y, '#6aa5e8', w, 1); px(x + 1, y + 1, '#2c5fa8', w - 1, 1); }); });
  cell(TEX.wood, () => { px(0, 0, '#a8713d', 16, 16); for (let y = 0; y < 16; y += 4) { px(0, y, '#8a5a2e', 16, 1); px((y * 3 + 5) % 16, y, '#8a5a2e', 1, 4); } for (let i = 0; i < 14; i++) px(r() * 16 | 0, r() * 16 | 0, '#b57d47'); });
  cell(TEX.carpet, () => { px(0, 0, '#9c3f55', 16, 16); for (let i = 0; i < 16; i += 4) for (let j = 0; j < 16; j += 4) { px(i + 1, j + 1, '#b25068', 2, 2); } px(0, 0, '#7d2f44', 16, 1); px(0, 0, '#7d2f44', 1, 16); });
  cell(TEX.tile, () => { px(0, 0, '#dcdce6', 16, 16); px(8, 0, '#c0c6d8', 8, 8); px(0, 8, '#c0c6d8', 8, 8); });
  cell(TEX.wall, () => { px(0, 0, '#d9cdb8', 16, 16); for (let x = 2; x < 16; x += 4) px(x, 0, '#cbbda4', 1, 13); px(0, 12, '#8a6a4a', 16, 4); px(0, 12, '#6f5238', 16, 1); });
  cell(TEX.walltop, () => { px(0, 0, '#3a3050', 16, 16); px(0, 0, '#4a4066', 16, 2); });
  cell(TEX.cliff, () => { speck('#8a7a6a', ['#96877a', '#7c6c5e'], 40); px(0, 0, '#a89a88', 16, 2); [[3, 4, 6], [9, 9, 5], [2, 12, 4], [12, 3, 3]].forEach(([x, y, h]) => px(x, y, '#5e5046', 1, h)); px(0, 15, '#5e5046', 16, 1); });
  cell(TEX.clifftop, () => { speck('#6f8f52', ['#7d9e5c', '#5f7d46', '#8a7a6a'], 50); });
  cell(TEX.mat, () => { px(0, 0, '#a8713d', 16, 16); px(2, 4, '#3f7d6a', 12, 9); px(3, 5, '#56a08a', 10, 7); });
  cell(TEX.dark, () => { px(0, 0, '#15121f', 16, 16); });
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let texMat = null;
export function atlasMat() { if (!texMat) texMat = new THREE.MeshToonMaterial({ map: makeAtlas(), gradientMap: ramp }); return texMat; }

export class TexBuilder {
  constructor() { this.pos = []; this.uv = []; }
  quad(a, b, c, d, cell) {
    const col = cell % N, row = cell >> 3, e = 0.5 / (N * CELL);
    const u0 = col / N + e, u1 = (col + 1) / N - e, v1 = 1 - row / N - e, v0 = 1 - (row + 1) / N + e;
    this.pos.push(...a, ...b, ...c, ...a, ...c, ...d);
    this.uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
  }
  top(x0, z0, x1, z1, y, cell) { this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], cell); }
  block(x, z, h, side, topCell) {   // one-tile column
    const x1 = x + 1, z1 = z + 1;
    this.top(x, z, x1, z1, h, topCell);
    this.quad([x, 0, z1], [x1, 0, z1], [x1, h, z1], [x, h, z1], side);
    this.quad([x1, 0, z], [x, 0, z], [x, h, z], [x1, h, z], side);
    this.quad([x1, 0, z1], [x1, 0, z], [x1, h, z], [x1, h, z1], side);
    this.quad([x, 0, z], [x, 0, z1], [x, h, z1], [x, h, z], side);
  }
  mesh() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, atlasMat()); m.receiveShadow = true; m.castShadow = true; return m;
  }
}

// ---------- characters: chunky box people with swinging limbs
export function makeChar(look = {}) {
  const L = Object.assign({ skin: 0xf2c8a0, hair: 0x4a3020, shirt: 0xd94f4f, pants: 0x3b4a7a, shoes: 0x2a2a33, style: 'short', scale: 1 }, look);
  const g = new THREE.Group(), u = g.userData;
  const part = fn => { const b = new Builder(); fn(b); return b.mesh(); };
  const limb = (x, y, fn) => { const p = new THREE.Group(); p.position.set(x, y, 0); p.add(part(fn)); g.add(p); return p; };
  const leg = b => { b.box(0, -.22, 0, .17, .22, .2, L.pants); b.box(0, -.3, .03, .18, .08, .26, L.shoes); };
  u.legL = limb(-.11, .3, leg); u.legR = limb(.11, .3, leg);
  const arm = b => { b.box(0, -.3, 0, .12, .3, .14, L.sleeve || L.shirt); b.box(0, -.37, 0, .12, .07, .14, L.skin); };
  u.armL = limb(-.29, .63, arm); u.armR = limb(.29, .63, arm);
  u.body = part(b => {
    b.box(0, .28, 0, .44, .36, .28, L.shirt);
    if (L.dress) b.box(0, .14, 0, .52, .2, .36, L.shirt);
    if (L.apron) b.box(0, .2, .145, .34, .4, .02, L.apron);
    if (L.pack) b.box(0, .3, -.21, .34, .3, .14, L.pack);
    if (L.tie) b.box(0, .34, .145, .07, .28, .02, L.tie);
    if (L.scarf) b.box(0, .6, 0, .5, .07, .34, L.scarf);
    b.box(0, .64, 0, .5, .42, .44, L.skin);                       // head
    if (L.goggles) { b.box(0, .8, .225, .46, .12, .03, L.goggles); b.box(-.11, .81, .245, .12, .08, .02, 0x9fe8ff); b.box(.11, .81, .245, .12, .08, .02, 0x9fe8ff); }
    else { b.box(-.11, .8, .225, .07, .1, .02, 0x1a1a22); b.box(.11, .8, .225, .07, .1, .02, 0x1a1a22); }
    if (L.glasses) { b.box(-.11, .8, .24, .15, .14, .01, 0xddeeff); b.box(.11, .8, .24, .15, .14, .01, 0xddeeff); }
    if (L.beard) b.box(0, .64, .2, .38, .14, .08, L.hair);
    const H = L.hair;
    if (L.style !== 'bald') { b.box(0, .72, -.21, .54, .34, .08, H); b.box(-.25, .78, -.04, .05, .26, .32, H); b.box(.25, .78, -.04, .05, .26, .32, H); }
    if (L.style === 'short' || L.style === 'long' || L.style === 'bun' || L.style === 'spiky') { b.box(0, 1.02, -.01, .54, .1, .5, H); b.box(0, .96, .2, .5, .1, .06, H); }
    if (L.style === 'long') { b.box(0, .42, -.2, .5, .34, .08, H); b.box(-.26, .5, -.05, .06, .5, .3, H); b.box(.26, .5, -.05, .06, .5, .3, H); }
    if (L.style === 'bun') b.sph(0, 1.16, -.1, .13, H);
    if (L.style === 'spiky') { b.cone(-.15, 1.1, 0, .09, .16, H); b.cone(.02, 1.1, -.05, .1, .2, H); b.cone(.17, 1.1, .02, .09, .15, H); }
    if (L.style === 'cap') { b.box(0, 1.02, -.01, .54, .13, .5, L.cap); b.box(0, 1.02, .3, .42, .04, .18, L.cap); }
  });
  g.add(u.body);
  u.t = 0; u.swing = 0;
  g.scale.setScalar(L.scale);
  return g;
}
export function animChar(g, dt, moving, time) {
  const u = g.userData; if (!u.legL) { if (u.anim) u.anim(time); return; }
  if (moving) u.t += dt * 11;
  const target = moving ? Math.sin(u.t) * 0.75 : 0;
  u.swing += (target - u.swing) * Math.min(1, dt * 18);
  u.legL.rotation.x = u.swing; u.legR.rotation.x = -u.swing;
  u.armL.rotation.x = -u.swing * 0.8; u.armR.rotation.x = u.swing * 0.8;
  u.body.position.y = moving ? Math.abs(Math.sin(u.t)) * 0.035 : Math.sin(time * 2 + g.id) * 0.008;
}

// ---------- enemies and other non-human actors
const E = {
  gnome(b) {
    b.box(-.12, 0, .04, .16, .08, .24, 0x3a2a20).box(.12, 0, .04, .16, .08, .24, 0x3a2a20);
    b.cyl(0, .06, 0, .27, .38, 0x3b6fd4); b.box(0, .2, 0, .58, .07, .5, 0x2a2a33);
    b.sph(0, .62, 0, .24, 0xf2c8a0); b.box(0, .36, .17, .34, .24, .12, 0xf4f4f4); b.sph(0, .56, .24, .06, 0xe89a8a);
    b.box(-.09, .64, .21, .06, .07, .03, 0x1a1a22).box(.09, .64, .21, .06, .07, .03, 0x1a1a22);
    b.cone(0, .76, 0, .27, .6, 0xd23b3b);
  },
  sock(b) {
    b.box(.1, 0, .02, .56, .24, .3, 0xf0f0f0); b.sph(.38, .12, .02, .15, 0xe06060);
    b.box(-.06, .22, 0, .28, .62, .28, 0xf0f0f0); b.box(-.06, .78, 0, .32, .16, .32, 0x4a7ad8); b.box(-.06, .7, 0, .3, .05, .3, 0xe06060);
    b.box(-.13, .56, .15, .07, .1, .02, 0x1a1a22).box(.01, .56, .15, .07, .1, .02, 0x1a1a22); b.box(-.06, .42, .15, .14, .05, .02, 0x1a1a22);
    b.box(-.34, .5, 0, .06, .2, .04, 0xffe24a, 0, 0, .5).box(-.4, .36, 0, .06, .16, .04, 0xffe24a, 0, 0, -.5);
    b.box(.2, .66, 0, .06, .2, .04, 0xffe24a, 0, 0, -.5).box(.26, .52, 0, .06, .16, .04, 0xffe24a, 0, 0, .5);
  },
  crow(b) {
    b.cyl(-.1, 0, 0, .03, .22, 0xe8a030).cyl(.1, 0, 0, .03, .22, 0xe8a030);
    b.sph(0, .46, 0, .3, 0x2a2a3c, .9, 1, 1.15); b.box(0, .34, -.36, .2, .08, .3, 0x1e1e2c);
    b.box(-.32, .3, 0, .08, .34, .4, 0x1e1e2c, 0, 0, .25).box(.32, .3, 0, .08, .34, .4, 0x1e1e2c, 0, 0, -.25);
    b.sph(0, .82, .1, .2, 0x2a2a3c); b.add(GEO.cone, 0, .8, .36, .14, .26, .14, 0xf2b632, 0, Math.PI / 2);
    b.box(-.1, .86, .26, .08, .08, .03, 0xffffff).box(.1, .86, .26, .08, .08, .03, 0xffffff);
    b.box(-.09, .86, .28, .04, .04, .02, 0x111111).box(.09, .86, .28, .04, .04, .02, 0x111111);
    b.box(0, .98, .08, .34, .04, .34, 0xf07020); b.cone(0, 1.0, .08, .14, .34, 0xf07020); b.cyl(0, 1.1, .08, .1, .06, 0xffffff);
  },
  mailbox(b) {
    b.box(-.16, 0, 0, .1, .3, .1, 0x555566).box(.16, 0, 0, .1, .3, .1, 0x555566);
    b.box(0, .28, 0, .52, .36, .72, 0x2f5fbf); b.add(GEO.cyl, 0, .64, 0, .52, .72, .52, 0x2f5fbf, 0, Math.PI / 2);
    b.box(0, .44, .365, .36, .1, .02, 0x14142a); for (let i = -1; i <= 1; i++) b.box(i * .1, .5, .375, .06, .05, .02, 0xffffff);
    b.box(-.12, .68, .365, .09, .1, .02, 0xffffff).box(.12, .68, .365, .09, .1, .02, 0xffffff);
    b.box(-.12, .68, .38, .04, .05, .02, 0x111111).box(.12, .68, .38, .04, .05, .02, 0x111111);
    b.box(.29, .56, .1, .04, .3, .06, 0xd23b3b).box(.29, .78, .16, .04, .1, .18, 0xd23b3b);
  },
  phone(b) {
    b.box(0, .3, 0, .2, .62, .16, 0x2ec4b6, 0, 0, .12);
    b.sph(-.02, .92, .1, .18, 0x2ec4b6, .8); b.sph(.04, .32, .1, .18, 0x2ec4b6, .8);
    b.box(-.07, .68, .09, .06, .08, .02, 0x111122).box(.07, .7, .09, .06, .08, .02, 0x111122); b.box(0, .56, .09, .12, .04, .02, 0x111122);
    for (let i = 0; i < 6; i++) b.box(.06 + Math.sin(i * 1.6) * .07, .2 - i * .045, 0, .06, .04, .06, 0x1c8a80);
  },
  boombox(b) {
    b.box(-.38, 0, 0, .14, .1, .2, 0x2a2a33).box(.38, 0, 0, .14, .1, .2, 0x2a2a33);
    b.box(0, .1, 0, 1.1, .52, .34, 0x5a6070); b.box(0, .6, 0, 1.1, .04, .34, 0x444957);
    for (const s of [-1, 1]) { b.add(GEO.cyl, s * .33, .36, .17, .34, .05, .34, 0x1c1c26, 0, Math.PI / 2); b.add(GEO.cyl, s * .33, .36, .2, .16, .04, .16, 0xf4f4f4, 0, Math.PI / 2); b.add(GEO.cyl, s * .33, .36, .22, .07, .04, .07, 0x111111, 0, Math.PI / 2); }
    b.box(0, .3, .175, .22, .16, .02, 0x22222c); b.box(0, .5, .175, .3, .05, .02, 0xd23b3b); b.box(0, .16, .175, .2, .05, .03, 0x111111);
    b.box(-.42, .62, 0, .05, .2, .05, 0x8a8f9c).box(.42, .62, 0, .05, .2, .05, 0x8a8f9c).box(0, .8, 0, .9, .05, .05, 0x8a8f9c);
    b.box(.5, .6, -.1, .03, .5, .03, 0xc0c4cc, 0, 0, -.35);
    b.sph(-.3, .64, .05, .13, 0x4f9a4a, .6).sph(.15, .64, -.06, .16, 0x3f8440, .5).sph(.4, .2, .16, .1, 0x4f9a4a, .7);
  },
  deadair(b) {
    b.box(-.12, 0, .03, .18, .08, .28, 0x111118).box(.12, 0, .03, .18, .08, .28, 0x111118);
    b.box(-.12, .06, 0, .16, .5, .18, 0x22222e).box(.12, .06, 0, .16, .5, .18, 0x22222e);
    b.box(0, .54, 0, .54, .58, .3, 0x2a2a38); b.box(0, .6, .155, .14, .5, .02, 0xf0f0f0); b.box(0, .62, .17, .07, .42, .02, 0xb02040);
    b.box(-.2, .86, .16, .16, .26, .02, 0x1c1c26, 0, 0, -.3).box(.2, .86, .16, .16, .26, .02, 0x1c1c26, 0, 0, .3);
    b.box(-.36, .42, 0, .14, .68, .16, 0x2a2a38).box(.36, .42, 0, .14, .68, .16, 0x2a2a38);
    b.box(-.36, .34, 0, .12, .1, .14, 0xe8e8e8).box(.36, .34, 0, .12, .1, .14, 0xe8e8e8);
    b.box(0, 1.12, 0, .26, .06, .24, 0xf0f0f0);
    b.box(0, 1.52, 0, .56, .1, .13, 0x111118); b.sph(-.25, 1.46, .02, .12, 0x111118, 1.1); b.sph(.25, 1.46, .02, .12, 0x111118, 1.1);
    for (let i = 0; i < 6; i++) b.box(.25 + Math.sin(i * 1.7) * .06, 1.36 - i * .045, 0, .05, .04, .05, 0x55555f);
    const r = rng(9); for (let i = 0; i < 16; i++) b.box((r() - .5) * .42, 1.2 + r() * .24, (r() - .5) * .24, .05, .04, .05, r() > .5 ? 0xd8d8e0 : 0x6a6a78);
  },
  barricade(b) {
    for (const s of [-1, 1]) { b.box(s * .36, 0, .1, .06, .7, .06, 0xd0d0d8, 0, .2).box(s * .36, 0, -.1, .06, .7, .06, 0xd0d0d8, 0, -.2); }
    b.box(0, .44, 0, .96, .2, .06, 0xf4f4f4); for (let i = -2; i <= 2; i += 2) b.box(i * .19, .44, .005, .16, .2, .07, 0xf07020);
    b.sph(0, .76, 0, .08, 0xffd84a);
  },
  radio(b) {
    b.box(0, 0, 0, .5, .34, .22, 0x8a5a2e); b.box(-.1, .08, .115, .2, .18, .02, 0x2a2a33); b.sph(.14, .2, .12, .05, 0xffd84a); b.box(.2, .34, 0, .02, .4, .02, 0xc0c4cc, 0, 0, -.3);
  },
};
export const ENEMY_H = { gnome: 1.3, sock: .95, crow: 1.3, mailbox: .95, phone: 1.1, boombox: .9, deadair: 1.65 };
export function makeEnemy(type, ownMat = false) {
  const b = new Builder(); (E[type] || E.gnome)(b);
  const mesh = b.mesh(ownMat ? newVcMat() : vcMat);
  const g = new THREE.Group(); g.add(mesh);
  const ph = Math.random() * 6, floaty = type === 'phone', wobble = type === 'sock' || type === 'boombox';
  g.userData.mesh = mesh; mesh.userData.ownMat = ownMat;
  g.userData.anim = t => {
    mesh.position.y = floaty ? .25 + Math.sin(t * 3 + ph) * .1 : Math.abs(Math.sin(t * 2.4 + ph)) * .04;
    mesh.rotation.z = wobble ? Math.sin(t * 4 + ph) * .06 : 0;
    mesh.scale.y = 1 + Math.sin(t * 2.4 + ph) * .025;
  };
  return g;
}
export function makeActor(look) {
  if (look && look.model) { const g = makeEnemy(look.model); g.scale.setScalar(look.scale || 1); return g; }
  return makeChar(look);
}

// ---------- swirling backdrop used by battles and the title screen
const hex3 = h => new THREE.Vector3((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255);
export function makeBackdrop(c1 = 0x2a1f6a, c2 = 0xd0407a, c3 = 0xffd84a) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, view.aspect, 0.1, 100);
  const mat = new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false,
    uniforms: { t: { value: 0 }, c1: { value: hex3(c1) }, c2: { value: hex3(c2) }, c3: { value: hex3(c3) }, asp: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `precision mediump float; varying vec2 vUv; uniform float t, asp; uniform vec3 c1, c2, c3;
      void main(){ vec2 p=(vUv-.5)*vec2(asp,1.)*5.5;
        float a=sin(p.x*1.3+t*.7+sin(p.y*1.1+t*.5)*1.6);
        float b=sin(length(p+vec2(sin(t*.3)*2.,cos(t*.23)*2.))*2.3-t*1.1);
        float c=sin((p.x+p.y)*.9+t*.4);
        float v=floor(((a+b+c)/3.*.5+.5)*7.)/7.;
        vec3 col=mix(c1,c2,v); col=mix(col,c3,step(.82,v)*.6);
        float d=mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.); col*=.94+.06*d;
        gl_FragColor=vec4(col,1.); }`,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); plane.renderOrder = -10; plane.frustumCulled = false;
  camera.add(plane); scene.add(camera);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x554466, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.position.set(2, 5, 6); scene.add(sun);
  const fit = () => {
    camera.aspect = view.aspect; camera.updateProjectionMatrix();
    const h = 2 * Math.tan(camera.fov * Math.PI / 360) * 50; plane.position.z = -50; plane.scale.set(h * view.aspect, h, 1);
    mat.uniforms.asp.value = view.aspect;
  };
  onResize(fit);
  return { scene, camera, mat, setColors(a, b, c) { mat.uniforms.c1.value = hex3(a); mat.uniforms.c2.value = hex3(b); mat.uniforms.c3.value = hex3(c); }, update(dt) { mat.uniforms.t.value += dt; } };
}

export function disposeScene(scene) {
  scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.userData.ownMat) o.material.dispose(); });
}
