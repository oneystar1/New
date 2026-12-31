// Static scenery, drawn into one merged vertex-colour mesh per map.
// Every prop takes the builder, the tile's centre (x, z) and a seeded random function.
export const PROPS = {
  tree(b, x, z, r) {
    const h = 1.1 + r() * .5, s = .9 + r() * .3, g = [0x3f8f4a, 0x358242, 0x4a9a50][r() * 3 | 0];
    b.cyl(x, 0, z, .13, .6, 0x6b4a2e); b.sph(x, .6 + h * .45, z, .52 * s, g, 1.05); b.sph(x + .18, .6 + h * .75, z - .08, .34 * s, 0x58ac5c); b.sph(x - .22, .62 + h * .4, z + .14, .3 * s, 0x2f7a3c);
  },
  pine(b, x, z, r) {
    const s = .85 + r() * .4, g = r() > .5 ? 0x2f6e4a : 0x286242, ox = (r() - .5) * .2, oz = (r() - .5) * .2;
    b.cyl(x + ox, 0, z + oz, .1, .4, 0x5a3e28);
    b.cone(x + ox, .3, z + oz, .55 * s, .9 * s, g); b.cone(x + ox, .3 + .55 * s, z + oz, .42 * s, .8 * s, g); b.cone(x + ox, .3 + 1.05 * s, z + oz, .28 * s, .7 * s, 0x3a8058);
  },
  bush(b, x, z) { b.sph(x - .12, .22, z, .3, 0x3f8f4a, .8); b.sph(x + .16, .2, z + .05, .26, 0x358242, .8); b.sph(x + .02, .34, z - .06, .22, 0x58ac5c, .8); },
  rock(b, x, z, r) { b.sph(x, .16, z, .36, 0x8c8c98, .6, 1.1, .9); b.sph(x + .2, .1, z + .16, .18, 0x777786, .7); if (r() > .5) b.sph(x - .2, .3, z - .05, .14, 0x9c9caa, .7); },
  fence(b, x, z, r, n) {
    const c = 0xe8e0d0;
    if (n.v) { b.box(x, 0, z - .35, .1, .6, .1, c).box(x, 0, z + .35, .1, .6, .1, c); b.box(x, .2, z, .05, .08, 1, c).box(x, .42, z, .05, .08, 1, c); }
    else { b.box(x - .35, 0, z, .1, .6, .1, c).box(x + .35, 0, z, .1, .6, .1, c); b.box(x, .2, z, 1, .08, .05, c).box(x, .42, z, 1, .08, .05, c); }
  },
  lamp(b, x, z) { b.cyl(x, 0, z, .06, 1.7, 0x3a3a48); b.box(x, 0, z, .2, .12, .2, 0x2a2a33); b.box(x, 1.66, z + .12, .1, .06, .34, 0x3a3a48); b.box(x, 1.5, z + .24, .2, .16, .2, 0xfff2a8); },
  mailbox(b, x, z) { b.box(x, 0, z, .1, .6, .1, 0x7a5a3a); b.box(x, .6, z, .34, .28, .5, 0x3b6fd4); b.box(x, .88, z, .34, .06, .5, 0x2a52a8); b.box(x + .19, .7, z + .1, .04, .24, .05, 0xd23b3b); b.box(x, .66, z + .255, .2, .05, .02, 0xffd84a); },
  sign(b, x, z) { b.box(x, 0, z, .08, .7, .08, 0x7a5a3a); b.box(x, .5, z + .03, .7, .44, .06, 0xe6d3a8); b.box(x, .78, z + .065, .5, .04, .01, 0x6b4a2e).box(x, .68, z + .065, .4, .04, .01, 0x6b4a2e).box(x, .58, z + .065, .46, .04, .01, 0x6b4a2e); },
  bench(b, x, z) { b.box(x, .26, z, .96, .07, .36, 0x9a6a3a); b.box(x, .33, z - .16, .96, .34, .06, 0x9a6a3a); b.box(x - .4, 0, z, .08, .26, .3, 0x3a3a48).box(x + .4, 0, z, .08, .26, .3, 0x3a3a48); },
  bed(b, x, z) { b.box(x, 0, z, .9, .26, .96, 0x8a5a2e); b.box(x, .26, z + .08, .84, .12, .78, 0x5a7ad8); b.box(x, .28, z - .3, .6, .12, .24, 0xf4f4f4); b.box(x, 0, z - .46, .9, .6, .06, 0x6f4522); },
  shelf(b, x, z, r) {
    b.box(x, 0, z - .1, .92, 1.3, .5, 0x7a5030);
    for (let s = 0; s < 3; s++) { b.box(x, .14 + s * .38, z + .13, .84, .04, .06, 0x5e3c22); for (let i = 0; i < 5; i++) b.box(x - .32 + i * .16, .18 + s * .38, z + .1, .1, .22 + r() * .08, .12, [0xd23b3b, 0x3b6fd4, 0x4f9a4a, 0xffd84a, 0x9c5fd0, 0xf07020][r() * 6 | 0]); }
  },
  table(b, x, z) { b.box(x, .42, z, .98, .08, .8, 0xb07a44); for (const [dx, dz] of [[-.4, -.3], [.4, -.3], [-.4, .3], [.4, .3]]) b.box(x + dx, 0, z + dz, .08, .42, .08, 0x7a5030); b.cyl(x - .15, .5, z, .1, .04, 0xf4f4f4); },
  phone(b, x, z) { b.box(x, 0, z, .6, .56, .5, 0x7a5030); b.box(x, .56, z, .34, .1, .26, 0xd8c8a8); b.box(x, .66, z, .42, .07, .1, 0xc0b090); b.cyl(x, .665, z + .02, .08, .03, 0x2a2a33); },
  couch(b, x, z) { b.box(x, 0, z, 1, .3, .8, 0x4a8a7a); b.box(x, .3, z - .3, 1, .4, .2, 0x3f7868); b.box(x, .3, z + .05, .94, .08, .5, 0x5aa090); },
  fridge(b, x, z) { b.box(x, 0, z - .08, .8, 1.5, .7, 0xe8ecf0); b.box(x, .96, z + .275, .76, .02, .02, 0x9aa0aa); b.box(x - .28, 1.1, z + .29, .05, .24, .04, 0x9aa0aa).box(x - .28, .5, z + .29, .05, .3, .04, 0x9aa0aa); b.box(x + .1, 1.2, z + .28, .1, .1, .01, 0xd23b3b).box(x + .22, 1.1, z + .28, .08, .08, .01, 0xffd84a); },
  counter(b, x, z) { b.box(x, 0, z, 1, .66, .8, 0xcfd4dc); b.box(x, .66, z, 1, .06, .86, 0x6a7080); },
  workbench(b, x, z, r) { b.box(x, .5, z, 1, .08, .7, 0x8a8f9c); b.box(x - .42, 0, z, .08, .5, .6, 0x555a66).box(x + .42, 0, z, .08, .5, .6, 0x555a66); b.box(x - .2, .58, z, .2, .12, .14, 0xd23b3b); b.cyl(x + .2, .58, z + .1, .07, .16, 0xffd84a); if (r() > .4) b.box(x + .1, .58, z - .2, .3, .2, .16, 0x3b6fd4); },
  register(b, x, z) { PROPS.counter(b, x, z); b.box(x, .72, z, .4, .2, .34, 0x3a3a48); b.box(x, .92, z - .08, .3, .16, .06, 0x7be08a); },
  tower(b, x, z) {   // radio mast: (x, z) is the centre of a 2x2 footprint
    const c = 0xc8ccd6, R = 0xd23b3b;
    b.box(x, 0, z, 1.9, .2, 1.9, 0x8a8f9c);
    for (let i = 0; i < 7; i++) {
      const y = .2 + i * .9, w = .8 - i * .1, col = i % 2 ? c : R;
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box(x + sx * w, y, z + sz * w, .1, .92, .1, col);
      b.box(x, y + .82, z + w, w * 2, .07, .07, col).box(x, y + .82, z - w, w * 2, .07, .07, col).box(x + w, y + .82, z, .07, .07, w * 2, col).box(x - w, y + .82, z, .07, .07, w * 2, col);
      b.box(x, y + .4, z + w, w * 2.4, .05, .05, col, 0, 0, .7);
    }
    b.box(x, 6.5, z, .08, 1.4, .08, c); b.sph(x, 8, z, .16, 0xff5a5a);
    b.box(x + 1.5, 0, z + .6, .9, .8, .7, 0x9aa0aa); b.box(x + 1.5, .8, z + .6, 1, .08, .8, 0x6a7080); b.box(x + 1.5, .3, z + .96, .3, .5, .02, 0x3a3a48);
  },
};

// Buildings: a walled box with a roof. The camera only ever sees the south face.
export function building(b, B) {
  const cx = B.x + B.w / 2, cz = B.y + B.h / 2, zf = B.y + B.h - .08, H = B.style === 'mart' ? 1.7 : 1.5;
  const trim = 0xf4efe2, dark = 0x2a2233, win = B.lit ? 0xffe28a : 0x44557a;
  b.box(cx, 0, cz - .04, B.w - .16, H, B.h - .16, B.wall); b.box(cx, 0, cz - .04, B.w - .1, .14, B.h - .1, 0x8a8078);
  const dx = B.door + .5;
  b.box(dx, 0, zf + .01, .62, 1.02, .04, trim); b.box(dx, 0, zf + .03, .5, .94, .04, B.doorCol || 0x7a4a2a); b.sph(dx + .16, .46, zf + .06, .04, 0xffd84a);
  b.box(dx, 0, zf + .3, .8, .06, .5, 0x9a9488);
  if (B.style === 'mart') {
    b.box(cx, H, cz - .04, B.w, .16, B.h, 0xd9d4c8);
    b.box(cx, H - .5, zf + .06, B.w - .5, .4, .06, 0xd23b3b); b.box(cx, H - .42, zf + .1, B.w - 1.6, .06, .02, 0xffffff).box(cx, H - .3, zf + .1, B.w - 2.4, .06, .02, 0xffffff);
    for (let i = 0; i < B.w; i++) b.box(B.x + i + .5, H - .82, zf + .25, .98, .06, .5, i % 2 ? 0xffffff : 0xd23b3b, 0, .25);
    for (const wx of [B.x + 1.2, B.x + 2.2, B.x + B.w - 1.2, B.x + B.w - 2.2]) if (Math.abs(wx - dx) > .8) { b.box(wx, .3, zf + .01, .9, .6, .04, trim); b.box(wx, .34, zf + .03, .8, .52, .04, 0xbfe8ff); }
    b.box(B.x + B.w - 1, H + .16, cz, .6, .3, .6, 0x9aa0aa);
    return;
  }
  b.pyr(cx, H, cz - .04, B.w + .3, 1.15, B.h + .3, B.roof); b.box(cx, H, cz - .04, B.w + .1, .08, B.h + .1, trim);
  b.box(B.x + B.w - 1.1, H + .3, cz - .5, .34, .8, .34, 0x9a5a4a);
  if (B.garage) { const gx = B.x + B.w - 1.9; b.box(gx, 0, zf + .01, 2.3, 1.2, .04, trim); b.box(gx, 0, zf + .03, 2.14, 1.12, .04, 0xb8bcc6); for (let i = 1; i < 4; i++) b.box(gx, i * .28, zf + .055, 2.14, .03, .02, 0x8a8f9c); }
  for (const wx of B.garage ? [B.x + .8] : [B.x + .9, B.x + B.w - .9]) if (Math.abs(wx - dx) > .7) {
    b.box(wx, .52, zf + .01, .66, .6, .04, trim); b.box(wx, .56, zf + .03, .54, .52, .04, win); b.box(wx, .56, zf + .05, .04, .52, .02, trim).box(wx, .8, zf + .05, .54, .04, .02, trim);
  }
  b.box(dx, 1.08, zf + .05, .24, .14, .03, dark);
}

export function chest(b, open) {
  b.box(0, 0, 0, .6, .36, .5, 0xe04a6a); b.box(0, .14, .255, .1, .22, .02, 0xffd84a); b.box(0, .14, 0, .1, .23, .52, 0xffd84a);
  if (open) { b.box(0, .36, -.3, .64, .1, .06, 0xb83050); b.box(0, .3, 0, .5, .04, .4, 0x2a1020); }
  else { b.box(0, .36, 0, .64, .12, .54, 0xf06a88); b.box(0, .36, 0, .1, .13, .56, 0xffd84a); b.sph(-.1, .56, 0, .1, 0xffd84a, .8); b.sph(.1, .56, 0, .1, 0xffd84a, .8); }
}
