// Boot, main loop and the game API handed to every script.
import { initRenderer, renderer, makeBackdrop } from './gfx.js';
import { input } from './input.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { tick, wait } from './clock.js';
import { world } from './world.js';
import { battle, startBattle } from './battle.js';
import { pauseMenu, shop, itemsMenu } from './menus.js';
import { MAPS, goal } from './maps.js';
import { CHARS, ITEMS } from './data.js';
import { newState, loadGame, saveGame, mkChar, maxHp, maxSp } from './state.js';

const $ = id => document.getElementById(id);
let mode = 'title', titleBg = null, goalText = '';

const g = {
  s: null,
  get f() { return this.s.flags; },
  say: (name, pages) => ui.say(name, pages),
  async ask(name, text, options) { await ui.say(name, text); return ui.choose(options, {}); },
  wait, sfx: n => audio.sfx(n), music: n => audio.music(n), fade: (on, d) => ui.fade(on, d), banner: (a, b) => ui.banner(a, b),
  has: id => !!g.s.inv[id],
  take(id) { if (g.s.inv[id]) { g.s.inv[id]--; if (!g.s.inv[id]) delete g.s.inv[id]; } },
  async give(id, n = 1) { g.s.inv[id] = (g.s.inv[id] || 0) + n; audio.sfx('chest'); await ui.say(null, `Got ${n > 1 ? n + ' x ' : 'a '}${ITEMS[id].name}!`); },
  money(n) { g.s.money = Math.max(0, g.s.money + n); },
  join(id, lvl = 1) { if (!g.s.chars[id]) g.s.chars[id] = mkChar(id, lvl); if (!g.s.party.includes(id)) g.s.party.push(id); },
  healAll() { for (const id of g.s.party) { const c = g.s.chars[id]; c.hp = maxHp(c); c.sp = maxSp(c); } },
  refresh() { world.reload(); },
  save() { const p = world.player; g.s.x = p.x; g.s.y = p.y; g.s.dir = p.dir; g.s.map = world.id; return saveGame(g.s); },
  shop: stock => shop(g, stock),
  pause: () => pauseMenu(g),
  items: () => itemsMenu(g),
  async warp(map, x, y, dir, sound) {
    if (sound) audio.sfx(sound);
    await ui.fade(1, 0.22);
    const prev = world.id; world.load(map, x, y, dir);
    if (prev !== map) { g.save(); ui.toast(MAPS[map].name); }
    await ui.fade(0, 0.22);
  },
  async battle(ids, opts) {
    audio.sfx('encounter'); await ui.flash(3); await ui.fade(1, 0.2);
    const r = await startBattle(g, ids, opts);
    if (r === 'lose') { await g.defeat(); return r; }
    const def = MAPS[world.id]; g.music(typeof def.music === 'function' ? def.music(g.f) : def.music);
    await ui.fade(0, 0.25);
    return r;
  },
  async defeat() {
    g.money(-Math.floor(g.s.money / 2)); g.healAll();
    world.load('home', 1.5, 2.5, 'down'); g.save();
    await ui.fade(0, 0.8);
    await ui.say(null, ['You wake up in your own bed. It was probably a dream.', 'Your wallet is lighter. Dreams do not usually do that.']);
  },
  async mailbox() {
    await ui.say(null, 'A blue mailbox. You could send a postcard to yourself, so you remember all this.');
    if (await ui.choose(['Send a postcard (save)', 'Not now'], {}) === 0) { const ok = g.save(); audio.sfx('save'); await ui.say(null, ok ? 'Posted. Whatever happens, you will remember up to here.' : 'The slot is jammed. (This browser is not letting the game save.)'); }
  },
  async openChest(ch) {
    const c = ch.def;
    if (g.f['c_' + c.id]) { await ui.say(null, 'An empty gift box. Somebody already had a birthday.'); return; }
    g.f['c_' + c.id] = 1; world.setChestOpen(ch); await g.give(c.item, c.n || 1);
    if (ITEMS[c.item].slot) await ui.say(null, 'You can put it on from Equip in the menu.');
  },
};

async function title() {
  mode = 'title'; $('title').style.display = 'flex'; audio.music('title');
  const save = loadGame();
  const opts = save ? ['Continue', 'New Game'] : ['New Game'];
  let pickd = await ui.choose(opts, { cls: 'm-title' });
  if (save && pickd === 1 && await ui.choose(['Keep my save', 'Start over'], { title: 'Erase the old save?', cls: 'm-title' }) === 0) pickd = 0;
  await ui.fade(1, 0.5); $('title').style.display = 'none';
  if (save && pickd === 0) { g.s = save; world.load(save.map, save.x, save.y, save.dir); mode = 'world'; await ui.fade(0, 0.5); ui.toast(MAPS[save.map].name); return; }
  g.s = newState(); audio.music(null);
  world.load('home', 1.5, 2.5, 'down'); world.locked++;
  mode = 'world'; audio.music(null);
  await ui.say(null, ['Marrow Bend. Population 4,112.', 'A town so quiet you can hear the streetlights think.', 'Tonight, at 3:17 AM, every phone in town is about to ring.', 'Only one kid is going to answer.']);
  await ui.fade(0, 1.0); audio.sfx('ring'); await wait(0.9); audio.sfx('ring'); await wait(0.9);
  await ui.say(null, 'RRRING. RRRRRING.'); await ui.say('Wren', '...The landline? We still HAVE a landline?');
  audio.music('night'); world.locked--;
  ui.toast(input.device === 'touch' ? 'Drag to walk. A to talk. Y for the menu.' : 'Arrows / WASD to walk. Z or Space to talk.', 4);
}

let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016) * (window.__speed || 1); last = now;
  input.update(dt); tick(dt); ui.update(dt);
  const inWorld = mode === 'world' && !battle.active;
  document.body.classList.toggle('inworld', inWorld && !world.locked && !ui.busy());
  document.body.classList.toggle('ingame', mode === 'world');
  if (inWorld && g.s) { const t = 'GOAL: ' + goal(g, world.id); if (t !== goalText) { goalText = t; $('goal').textContent = t; } }
  if (battle.active) { battle.update(dt); renderer.render(battle.scene, battle.camera); }
  else if (mode === 'world') { if (!world.locked && !ui.busy()) world.update(dt); world.sync(dt); renderer.render(world.scene, world.camera); }
  else { titleBg.update(dt); renderer.render(titleBg.scene, titleBg.camera); }
}

function boot() {
  initRenderer($('c'));
  titleBg = makeBackdrop(0x14102e, 0x4a3aa8, 0xd0407a);
  world.init(g); battle.init();
  window.__game = { g, world, battle, input, ui, get mode() { return mode; } };   // for tests and tinkering
  requestAnimationFrame(frame);
  title();
}
boot();
