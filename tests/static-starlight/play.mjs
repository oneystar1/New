// End-to-end check for Static & Starlight: boots the game in headless Chromium, checks every map is fully
// reachable, then plays the Chapter 1 story beats and battles through the real UI by pressing confirm.
// Usage: node tests/static-starlight/play.mjs [--shots dir]
import { createRequire } from 'module';
import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright')); }
const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..', '..', 'static-starlight');
const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
const types = { '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); } }); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 932, height: 430 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text())) errs.push(m.text()); });
await pg.route('**/fonts.googleapis.com/**', r => r.abort());
await pg.goto(`http://localhost:${srv.address().port}/index.html`);
await pg.waitForFunction(() => window.__game);
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const shot = async n => { if (shots) await pg.screenshot({ path: path.join(shots, n + '.png') }); };
await pg.evaluate(() => { window.__speed = 6; });
// press confirm until the world is free again
const mash = async (limit = 240000) => { const t0 = Date.now(); for (;;) { const st = await pg.evaluate(() => ({ free: __game.mode === 'world' && !__game.world.locked && !__game.ui.busy() && !__game.battle.active })); if (st.free) return true; if (Date.now() - t0 > limit) return false; await pg.keyboard.press('KeyZ'); await pg.waitForTimeout(35); } };
const run = async (expr) => { await pg.evaluate(expr); return mash(); };

await shot('title');
ok(await mash(), 'new game: intro plays and hands over control');
ok(await pg.evaluate(() => __game.world.id === 'home'), 'starts at home');

// reachability of everything on every map
const reach = await pg.evaluate(() => {
  const { world, g } = __game, MAPS = {}; const out = [];
  const starts = { home: [1, 2], town: [6, 8], garage: [4, 5], mart: [5, 5], woods: [1, 14], hill: [11, 23] };
  g.s.flags.gate = 1;
  for (const id of Object.keys(starts)) {
    world.load(id, starts[id][0] + .5, starts[id][1] + .5, 'down'); const m = world.map, def = m.def;
    const seen = new Set(), q = [starts[id]]; seen.add(starts[id].join());
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (!seen.has(k) && !world.solid(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
    const near = (x, y) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has((x + dx) + ',' + (y + dy)));
    for (const c of def.chests || []) if (!near(c.x, c.y)) out.push(`${id}: chest ${c.id} unreachable`);
    for (const n of def.npcs || []) if (n.talk && !near(n.x, n.y)) out.push(`${id}: npc at ${n.x},${n.y} unreachable`);
    for (const k of Object.keys(def.interact || {})) { const [x, y] = k.split(',').map(Number); if (!near(x, y)) out.push(`${id}: interact ${k} unreachable`); }
    for (const w of def.warps || []) if (!seen.has(w.x + ',' + w.y)) out.push(`${id}: warp ${w.x},${w.y} unreachable`);
    for (const r of def.roamers || []) if (!seen.has(r.x + ',' + r.y)) out.push(`${id}: roamer ${r.x},${r.y} in a wall`);
    for (const w of def.warps || []) { world.load(w.to, w.tx + .5, w.ty + .5); if (world.solid(w.tx, w.ty)) out.push(`${id}: warp to ${w.to} lands in a wall`); world.load(id, 1, 1); }
  }
  delete g.s.flags.gate; world.load('home', 1.5, 2.5, 'down');
  return out;
});
ok(reach.length === 0, 'every chest, NPC, sign, warp and enemy is reachable' + (reach.length ? '\n     ' + reach.join('\n     ') : ''));

const M = `(await import('./src/maps.js')).MAPS`;
ok(await run(`(async()=>{ const M=${M}; __game.world.run(M.home.interact['10,5']); })()`) && await pg.evaluate(() => __game.g.f.call === 1), 'answering the phone sets the story going');
await run(`(async()=>{ const M=${M}; __game.world.run(M.home.npcs[0].talk); })()`);
ok(await pg.evaluate(() => __game.g.s.money === 20 && __game.g.s.inv.sandwich === 1), 'Mom hands over $20 and a sandwich');
await pg.evaluate(() => __game.world.load('garage', 4.5, 4.5, 'up'));
await run(`(async()=>{ const M=${M}; __game.world.run(M.garage.npcs[0].talk); })()`);
ok(await pg.evaluate(() => __game.g.f.odieAsk === 1 && !__game.g.f.odie), 'Odie asks for a battery');
await pg.evaluate(() => { __game.g.s.inv.battery = 1; });
await run(`(async()=>{ const M=${M}; __game.world.run(M.garage.npcs[0].talk); })()`);
ok(await pg.evaluate(() => __game.g.s.party.length === 2 && __game.world.followers.length === 1), 'Odie joins and follows');
await pg.evaluate(() => __game.world.load('town', 30.5, 9.5, 'right'));
await run(`(async()=>{ const M=${M}; __game.world.run(M.town.npcs[3].talk); })()`);
ok(await pg.evaluate(() => __game.g.f.gate === 1 && !__game.world.actors.some(a => a.def.look.model === 'barricade')), 'Officer Plum lifts the barricade');
await shot('town');

// fight every roaming group once, bashing only
for (const map of ['woods', 'hill']) {
  const groups = await pg.evaluate(async m => (await import('./src/maps.js')).MAPS[m].roamers.map(r => r.group), map);
  await pg.evaluate(m => __game.world.load(m, 11.5, 22.5, 'up'), map === 'woods' ? 'woods' : 'hill');
  for (const grp of groups) {
    await pg.evaluate(() => __game.g.healAll());
    await pg.evaluate(grp => { window.__res = null; __game.world.run(async () => { window.__res = await __game.g.battle(grp); }); }, grp);
    await pg.waitForTimeout(400); if (grp[0] === 'boombox') await shot('battle');
    await mash();
    const r = await pg.evaluate(() => window.__res);
    if (r === 'lose') await pg.evaluate(m => __game.world.load(m, 11.5, 22.5, 'up'), map);
    console.log(`     ${map} [${grp.join(', ')}] -> ${r}   ` + await pg.evaluate(() => __game.g.s.party.map(id => { const c = __game.g.s.chars[id]; return `${id} L${c.lvl} ${c.hp}hp`; }).join(', ')));
    ok(r === 'win' || r === 'lose', `battle resolves cleanly (${grp.join('+')})`);
  }
}
// boss: retry until won (bash-only play is not how a person fights it)
// give the party the gear a player would have found by now, so the attack-only run is less of a coin flip
await pg.evaluate(() => { const c = __game.g.s.chars; c.wren.equip = { weapon: 'trickyoyo', charm: 'hoodie' }; c.odie.equip = { weapon: 'bigwrench', charm: 'helmet' }; });
let tries = 0, won = false;
while (tries < 10 && !won) {
  tries++;
  await pg.evaluate(() => { __game.g.healAll(); __game.world.load('hill', 11.5, 9.5, 'up'); });
  await run(`(async()=>{ const M=${M}; __game.world.run(M.hill.triggers[0].run); })()`);
  won = await pg.evaluate(() => __game.g.f.ch1done === 1);
  console.log(`     boss attempt ${tries}: ${won ? 'won' : 'lost'}`);
  if (!won) ok(await pg.evaluate(() => __game.world.id === 'home'), 'losing sends you home to bed');
}
ok(won, 'Dead Air can be beaten and Chapter 1 completes');
await shot('dawn');
ok(await pg.evaluate(() => { try { return JSON.parse(localStorage.getItem('static-starlight-save-v1')).flags.ch1done === 1; } catch { return false; } }), 'the chapter end is saved');
await pg.reload(); await pg.waitForFunction(() => window.__game); await pg.evaluate(() => { window.__speed = 6; });
await pg.waitForTimeout(500); await pg.keyboard.press('KeyZ'); await pg.waitForTimeout(1500);
ok(await pg.evaluate(() => __game.mode === 'world' && __game.g.s.party.length === 2 && __game.g.f.ch1done === 1), 'Continue restores the save after a reload');
ok(errs.length === 0, 'no script errors' + (errs.length ? '\n     ' + errs.join('\n     ') : ''));
await b.close(); srv.close();
console.log(fails ? `\n${fails} check(s) failed` : '\nall checks passed');
process.exit(fails ? 1 : 0);
