// Turn-based battles. Everyone picks a command, then the round plays out in speed order.
// Modern touches: a timed "on beat" press on basic attacks, and a shared Groove meter that unlocks an Encore.
import { THREE, makeEnemy, makeBackdrop, view, onResize, ENEMY_H } from './gfx.js';
import { input } from './input.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { tween, wait } from './clock.js';
import { CHARS, ITEMS, SKILLS, ENEMIES } from './data.js';
import { stat, maxHp, maxSp, xpNext, knownSkills, applyItem } from './state.js';

const $ = id => document.getElementById(id);
const cardsEl = $('cards'), msgEl = $('bmsg'), ptrEl = $('ptr'), beatEl = $('beat'), grooveEl = $('groove'), layer = $('layer');
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const PALETTES = [[0x2a1f6a, 0xd0407a, 0xffd84a], [0x0f3d5c, 0x2ec4b6, 0xf4f0e0], [0x3a1050, 0x7a4ad8, 0x5ec8ff], [0x5c1f0f, 0xf07020, 0xffd84a], [0x103a2a, 0x4f9a4a, 0xd8f06a]];

let bd = null, time = 0, pointAt = null, beatState = null, msgSkip = null, foes = [];
export const battle = {
  active: false,
  get scene() { return bd.scene; }, get camera() { return bd.camera; },
  init() { bd = makeBackdrop(); onResize(layout); },
  update(dt) {
    time += dt; bd.update(dt);
    for (const e of foes) if (e.obj.visible) e.obj.userData.anim(time);
    if (pointAt && pointAt.obj) { const s = screenPos(pointAt, pointAt.h + 0.25); ptrEl.style.display = 'block'; ptrEl.style.left = s.x + 'px'; ptrEl.style.top = s.y + 'px'; } else ptrEl.style.display = 'none';
    if (beatState) {
      const b = beatState; b.t += dt;
      const k = Math.max(0, 1 - b.t / b.dur); beatEl.firstElementChild.style.transform = `scale(${1 + k * 1.6})`;
      if (!b.done && input.confirm()) { b.done = true; b.hit = Math.abs(b.t - b.dur) < 0.13; beatEl.classList.add(b.hit ? 'hit' : 'miss'); if (b.hit) audio.sfx(beatEl.classList.contains('guard') ? 'guard' : 'beat'); }
      if (b.t > b.dur + 0.14) { beatEl.style.display = 'none'; beatState = null; b.res(b.hit); }
    }
    if (msgSkip && input.confirm()) msgSkip();
  },
};
function layout() {
  if (!bd) return;
  const n = Math.max(1, foes.length), half = (n - 1) * 1.05 + 1.5, fov = bd.camera.fov * Math.PI / 360;
  const dist = Math.max(6.2, half / (Math.tan(fov) * view.aspect));
  bd.camera.position.set(0, 1.5 + dist * 0.12, dist); bd.camera.lookAt(0, 0.85, 0);
}
const _v = new THREE.Vector3();
function screenPos(e, y) {
  _v.set(e.obj.position.x, y, e.obj.position.z).project(bd.camera);
  const r = layer.getBoundingClientRect();
  return { x: (_v.x * .5 + .5) * innerWidth - r.left, y: (-_v.y * .5 + .5) * innerHeight - r.top };
}
function floater(pos, text, cls = '') {
  const d = document.createElement('div'); d.className = 'dmg ' + cls; d.textContent = text; d.style.left = pos.x + 'px'; d.style.top = pos.y + 'px';
  layer.appendChild(d); setTimeout(() => d.remove(), 950);
}
async function msg(text, hold = 0.95) {
  msgEl.style.display = 'block'; msgEl.textContent = text;
  await Promise.race([wait(hold), new Promise(r => { setTimeout(() => { msgSkip = r; }, 140); })]);
  msgSkip = null;
}
function beat(at, dur = 0.62, guard = false) {   // `at` is a foe, or a screen position { x, y }
  return new Promise(res => {
    const s = at.obj ? screenPos(at, at.h * 0.5) : at; beatEl.style.left = s.x + 'px'; beatEl.style.top = s.y + 'px';
    beatEl.className = guard ? 'guard' : ''; beatEl.style.display = 'block';
    beatState = { t: 0, dur, done: false, hit: false, res };
  });
}

export async function startBattle(g, ids, opts = {}) {
  const s = g.s, boss = ids.some(id => ENEMIES[id].boss);
  // ----- set up fighters
  const party = s.party.map(id => { const c = s.chars[id]; return { isParty: true, c, id, name: CHARS[id].name, st: { sleep: 0, def: 0, atk: 0, guard: false }, get alive() { return c.hp > 0; } }; });
  const count = {}; ids.forEach(id => { count[id] = (count[id] || 0) + 1; }); const seen = {};
  foes = ids.map((id, i) => {
    const d = ENEMIES[id], obj = makeEnemy(d.model, true); obj.scale.setScalar(d.scale || 1);
    obj.position.set((i - (ids.length - 1) / 2) * 2.1, 0, d.boss ? -0.4 : 0); bd.scene.add(obj);
    seen[id] = (seen[id] || 0) + 1;
    return { d, obj, name: d.name + (count[id] > 1 ? ' ' + 'ABCD'[seen[id] - 1] : ''), hp: d.hp, maxHp: d.hp, st: { sleep: 0, def: 0, atk: 0 }, h: (ENEMY_H[d.model] || 1) * (d.scale || 1), get alive() { return this.hp > 0; } };
  });
  const pal = boss ? [0x12081c, 0x7a1030, 0xf4f0e0] : pick(PALETTES); bd.setColors(...pal); layout();
  const living = arr => arr.filter(f => f.alive);
  const mat = e => e.obj.userData.mesh.material;

  // ----- HUD
  cardsEl.innerHTML = '';
  party.forEach(m => {
    const el = document.createElement('div'); el.className = 'win card';
    el.innerHTML = '<div class="nm"><span></span><span class="st"></span></div><div class="num"><span>HP</span><span class="hpn"></span></div><div class="bar"><i></i></div><div class="num"><span>SP</span><span class="spn"></span></div><div class="bar sp"><i></i></div>';
    el.querySelector('.nm span').textContent = m.name; cardsEl.appendChild(el); m.el = el;
  });
  const hud = () => {
    party.forEach(m => {
      const c = m.c, el = m.el; el.classList.toggle('ko', c.hp <= 0);
      el.querySelector('.hpn').textContent = c.hp + '/' + maxHp(c); el.querySelector('.spn').textContent = c.sp + '/' + maxSp(c);
      el.querySelector('.bar i').style.width = (c.hp / maxHp(c) * 100) + '%'; el.querySelector('.bar.sp i').style.width = (c.sp / maxSp(c) * 100) + '%';
      el.querySelector('.st').textContent = c.hp <= 0 ? 'KO' : m.st.sleep ? 'Zzz' : m.st.guard ? 'GRD' : m.st.def ? 'DEF+' : '';
    });
    grooveEl.querySelector('i').style.width = s.groove + '%'; grooveEl.classList.toggle('full', s.groove >= 100);
  };
  const addGroove = n => { s.groove = Math.min(100, s.groove + n); hud(); };
  const cardPos = m => { const r = m.el.getBoundingClientRect(), l = layer.getBoundingClientRect(); return { x: r.left + r.width / 2 - l.left, y: r.top - l.top }; };

  // ----- maths
  const atkOf = f => (f.isParty ? stat(f.c, 'atk') : f.d.atk) * (f.st.atk ? 1.35 : 1);
  const defOf = f => (f.isParty ? stat(f.c, 'def') : f.d.def) * (f.st.def ? 1.5 : 1) * (f.st.guard ? 2 : 1);
  const spdOf = f => (f.isParty ? stat(f.c, 'spd') : f.d.spd);
  const physical = (a, t, mult = 1) => Math.max(1, Math.round((atkOf(a) * 1.5 * mult - defOf(t) * 0.75) * rand(0.88, 1.12)));

  // ----- effects
  async function hurtFoe(e, dmg, cls = '') {
    e.hp = Math.max(0, e.hp - dmg); floater(screenPos(e, e.h * 0.7), dmg, cls);
    const m = mat(e), x0 = e.obj.position.x; m.emissive.setHex(0xffffff);
    await tween(0.25, k => { e.obj.position.x = x0 + Math.sin(k * 25) * 0.12 * (1 - k); m.emissive.setScalar(1 - k); });
    e.obj.position.x = x0; m.emissive.setHex(0);
    if (e.hp <= 0) { audio.sfx('die'); await tween(0.4, k => { m.opacity = 1 - k; e.obj.scale.setScalar((e.d.scale || 1) * (1 - k * 0.3)); e.obj.rotation.y = k * 3; }); e.obj.visible = false; await msg(`${e.name} ${e.d.boss ? 'hangs up for good!' : 'stops being a problem!'}`, 0.7); }
  }
  // Timed guard: a ring closes on the target's card while the enemy lunges. Press in time to soften the hit.
  async function incoming(e, ts) {
    const awake = ts.filter(x => !x.st.sleep);
    if (!awake.length) { await lunge(e); return false; }
    const p = cardPos(awake[0]); if (ts.length > 1) { const q = cardPos(awake[awake.length - 1]); p.x = (p.x + q.x) / 2; }
    p.y += awake[0].el.offsetHeight / 2;
    const ring = beat(p, 0.5, true); await wait(0.24); await lunge(e);
    const ok = await ring; if (ok) { addGroove(8); floater({ x: p.x, y: p.y - awake[0].el.offsetHeight }, 'GUARD!', 'note'); }
    return ok;
  }
  const soften = (dmg, ok, x) => (ok && !x.st.sleep ? Math.max(1, Math.round(dmg * 0.6)) : dmg);
  async function hurtAlly(m, dmg) {
    m.c.hp = Math.max(0, m.c.hp - dmg); audio.sfx('hurt'); floater(cardPos(m), dmg); m.el.classList.remove('hurt'); void m.el.offsetWidth; m.el.classList.add('hurt');
    if (m.st.sleep && Math.random() < 0.5) m.st.sleep = 0;
    addGroove(5); hud(); await wait(0.3);
    if (m.c.hp <= 0) { m.st.sleep = 0; await msg(`${m.name} is down!`, 0.8); }
  }
  async function lunge(e) { const z0 = e.obj.position.z; await tween(0.14, k => { e.obj.position.z = z0 + k * 1.3; }); await tween(0.14, k => { e.obj.position.z = z0 + (1 - k) * 1.3; }); }
  const camShake = () => tween(0.25, k => { bd.camera.position.x = Math.sin(k * 40) * 0.12 * (1 - k); });

  // ----- player actions
  async function doBash(m, target) {
    let t = target.alive ? target : living(foes)[0]; if (!t) return;
    m.el.classList.add('act'); msgEl.textContent = `${m.name} winds up...`; msgEl.style.display = 'block';
    const onBeat = await beat(t);
    const luck = stat(m.c, 'luck'), crit = Math.random() < luck / 120;
    if (Math.random() < 0.05 && !onBeat) { audio.sfx('miss'); await msg(`${m.name} swings and misses!`, 0.7); m.el.classList.remove('act'); return; }
    let dmg = physical(m, t, (onBeat ? 1.3 : 1) * (crit ? 1.6 : 1));
    audio.sfx(onBeat || crit ? 'crit' : 'hit'); if (onBeat) { addGroove(12); floater(screenPos(t, t.h + 0.2), 'ON BEAT!', 'note'); }
    msgEl.textContent = crit ? `SMAAASH! ${m.name} clobbers ${t.name}!` : `${m.name} bashes ${t.name}!`;
    await hurtFoe(t, dmg, crit ? 'weak' : ''); m.el.classList.remove('act');
  }
  async function doSkill(m, id, target) {
    const k = SKILLS[id]; if (m.c.sp < k.sp) { await msg(`${m.name} is out of SP!`); return; }
    m.c.sp -= k.sp; hud(); m.el.classList.add('act'); audio.sfx(k.fx || 'tune');
    await msg(`${m.name} tries ${k.name}!`, 0.7);
    if (k.type === 'dmg') {
      const ts = k.target === 'enemies' ? living(foes) : [target.alive ? target : living(foes)[0]].filter(Boolean);
      await ui.flash(1);
      for (const t of ts) {
        const weak = (t.d.weak || []).includes(k.el), res = (t.d.resist || []).includes(k.el);
        let dmg = Math.round((k.power * (1 + 0.11 * (m.c.lvl - 1)) + atkOf(m) * 0.5 - defOf(t) * 0.5) * rand(0.9, 1.1) * (weak ? 1.5 : res ? 0.5 : 1));
        dmg = Math.max(1, dmg);
        if (weak) { addGroove(20); floater(screenPos(t, t.h + 0.2), 'WEAK SPOT!', 'note'); audio.sfx('crit'); } else audio.sfx('hit');
        await hurtFoe(t, dmg, weak ? 'weak' : '');
        if (res) await msg(`${t.name} barely notices.`, 0.6);
      }
    } else if (k.type === 'heal') {
      const t = target.alive ? target : m; const h0 = t.c.hp; t.c.hp = Math.min(maxHp(t.c), t.c.hp + Math.round(k.power * (1 + 0.1 * (m.c.lvl - 1))));
      floater(cardPos(t), '+' + (t.c.hp - h0), 'heal'); hud(); await msg(`${t.name} feels better!`, 0.7);
    } else if (k.type === 'buff') {
      living(party).forEach(p => { p.st[k.stat] = k.turns + 1; }); hud(); await msg(`Everyone's Defense went up!`, 0.8);
    } else if (k.type === 'revive') {
      if (target.c.hp > 0) await msg('It has no effect.');
      else { target.c.hp = Math.ceil(maxHp(target.c) * k.power); hud(); floater(cardPos(target), 'UP!', 'heal'); await msg(`${target.name} sputters back to life!`); }
    }
    m.el.classList.remove('act');
  }
  async function doItem(m, id, target) {
    if (!s.inv[id]) { await msg(`${m.name} rummages for a ${ITEMS[id].name}. All gone!`); return; }
    const r = applyItem(target.c, id, target.st);
    await msg(`${m.name} uses a ${ITEMS[id].name}!`, 0.6);
    if (r) { s.inv[id]--; if (!s.inv[id]) delete s.inv[id]; audio.sfx('heal'); hud(); await msg(r, 0.8); } else await msg('It has no effect.');
  }
  async function doEncore(m) {
    s.groove = 0; hud(); audio.sfx('encore'); await msg('ENCORE! Everybody piles on!', 0.9); await ui.flash(2);
    const total = living(party).reduce((a, p) => a + atkOf(p), 0);
    for (const t of living(foes)) { audio.sfx('crit'); await hurtFoe(t, Math.max(1, Math.round(total * 1.9 - defOf(t) * 0.5)), 'weak'); }
  }

  // ----- enemy turn
  async function enemyAct(e) {
    if (e.st.sleep) return;
    const targets = living(party); if (!targets.length) return;
    let total = e.d.moves.reduce((a, m) => a + m.w, 0), r = Math.random() * total, mv = e.d.moves[0];
    for (const m of e.d.moves) { r -= m.w; if (r <= 0) { mv = m; break; } }
    if (mv.t === 'heal' && e.hp > e.maxHp * 0.7) mv = e.d.moves[0];
    if (mv.t === 'sleep' && targets.every(t => t.st.sleep)) mv = e.d.moves[0];
    let t = pick(mv.t === 'sleep' ? targets.filter(x => !x.st.sleep) : targets);
    const text = mv.msg.replace('{n}', e.name).replace('{t}', t.name);
    if (mv.t === 'atk') { await msg(text, 0.75); const ok = await incoming(e, [t]); camShake(); await hurtAlly(t, soften(physical(e, t, mv.mult || 1), ok, t)); }
    else if (mv.t === 'all') { await msg(text, 0.8); const ok = await incoming(e, targets); camShake(); for (const x of targets) await hurtAlly(x, soften(physical(e, x, mv.mult || 1), ok, x)); }
    else if (mv.t === 'sleep') { await msg(text, 0.9); if (Math.random() < mv.chance && !t.st.guard) { t.st.sleep = 3; hud(); await msg(`${t.name} dozes off!`, 0.8); } else await msg(`${t.name} shakes it off!`, 0.7); }
    else if (mv.t === 'drain') { await msg(text, 0.9); audio.sfx('static'); for (const x of targets) x.c.sp = Math.max(0, x.c.sp - mv.amt); hud(); await msg(`Everyone lost ${mv.amt} SP!`, 0.7); }
    else if (mv.t === 'buff') { e.st[mv.stat] = 4; await msg(text, 0.9); }
    else if (mv.t === 'heal') { e.hp = Math.min(e.maxHp, e.hp + mv.amt); floater(screenPos(e, e.h * 0.7), '+' + mv.amt, 'heal'); audio.sfx('heal'); await msg(text, 0.9); }
    else await msg(text, 0.9);
  }

  // ----- command menus
  const pickFoe = async () => { const fs = living(foes); if (fs.length === 1) return fs[0]; const i = await ui.choose(fs.map(f => f.name), { cls: 'm-cmd', cancel: true, title: 'Who?', onMove: k => { pointAt = k >= 0 ? fs[k] : null; } }); pointAt = null; return i < 0 ? null : fs[i]; };
  const pickAlly = async (anyState) => { const i = await ui.choose(party.map(p => ({ label: p.name, right: p.c.hp + '/' + maxHp(p.c), disabled: !anyState && !p.alive })), { cls: 'm-cmd', cancel: true, title: 'On whom?' }); return i < 0 ? null : party[i]; };
  async function command(m, canBack) {
    for (;;) {
      party.forEach(p => p.el.classList.toggle('act', p === m)); msgEl.style.display = 'none';
      const encore = s.groove >= 100, opts = ['Bash', 'Tunes', 'Items', 'Guard', { label: 'Run', disabled: boss }];
      if (encore) opts.unshift({ label: 'ENCORE!', desc: 'Spend the whole Groove meter on one huge group attack.' });
      const i = await ui.choose(opts, { cls: 'm-cmd', title: m.name, cancel: canBack, index: m.last || 0, hot: { flee: opts.length - 1 } });
      if (i < 0) return null;
      m.last = i; const sel = (encore ? ['encore'] : []).concat(['bash', 'tunes', 'items', 'guard', 'run'])[i];
      if (sel === 'encore') return { t: 'encore' };
      if (sel === 'guard') return { t: 'guard' };
      if (sel === 'run') return { t: 'run' };
      if (sel === 'bash') { const f = await pickFoe(); if (f) return { t: 'bash', target: f }; }
      if (sel === 'tunes') {
        const ks = knownSkills(m.c);
        const j = await ui.choose(ks.map(k => ({ label: SKILLS[k].name, right: SKILLS[k].sp + ' SP', disabled: m.c.sp < SKILLS[k].sp, desc: SKILLS[k].desc })), { cls: 'm-cmd', cancel: true, title: 'Tunes' });
        if (j < 0) continue; const k = SKILLS[ks[j]];
        if (k.target === 'enemy') { const f = await pickFoe(); if (f) return { t: 'skill', id: ks[j], target: f }; }
        else if (k.target === 'ally') { const a = await pickAlly(k.type === 'revive'); if (a) return { t: 'skill', id: ks[j], target: a }; }
        else return { t: 'skill', id: ks[j] };
      }
      if (sel === 'items') {
        const its = Object.keys(s.inv).filter(k => ITEMS[k].use);
        if (!its.length) { await msg('The backpack is empty. There is a single crumb.', 0.9); continue; }
        const j = await ui.choose(its.map(k => ({ label: ITEMS[k].name, right: 'x' + s.inv[k], desc: ITEMS[k].desc })), { cls: 'm-cmd', cancel: true, title: 'Items' });
        if (j < 0) continue; const a = await pickAlly(true); if (a) return { t: 'item', id: its[j], target: a };
      }
    }
  }

  // ----- run the fight
  battle.active = true; time = 0;
  cardsEl.style.display = 'flex'; grooveEl.style.display = 'block'; hud();
  g.music(boss ? 'boss' : 'battle');
  await ui.fade(0, 0.25);
  await msg(foes.length > 1 ? `${foes[0].d.name} and friends ${foes.length > 2 ? 'crowd in' : 'show up'}!` : `${foes[0].d.name} ${foes[0].d.intro}!`, 1.2);
  let result = null;
  while (!result) {
    // choose
    const acts = []; const able = living(party).filter(p => !p.st.sleep); let i = 0, fled = false;
    party.forEach(p => { p.st.guard = false; });
    while (i < able.length) {
      const c = await command(able[i], i > 0);
      if (!c) { i--; const u = acts.pop(); if (u && u.c.t === 'encore') s.groove = 100; continue; }
      acts.push({ f: able[i], c }); i++;
      if (c.t === 'run') break;
      if (c.t === 'encore') s.groove = 99.9;   // only one Encore per round
    }
    if (s.groove === 99.9) s.groove = 100;
    party.forEach(p => p.el.classList.remove('act'));
    const run = acts.find(a => a.c.t === 'run');
    if (run) {
      if (Math.random() < 0.65) { audio.sfx('flee'); await msg('You got away!', 0.9); result = 'flee'; break; }
      await msg("Couldn't get away!", 0.9); acts.length = 0; fled = true;
    }
    for (const a of acts) if (a.c.t === 'guard') { a.f.st.guard = true; } hud();
    const order = acts.filter(a => a.c.t !== 'guard').map(a => ({ f: a.f, c: a.c, s: spdOf(a.f) * rand(0.85, 1.15) }))
      .concat(living(foes).map(e => ({ f: e, s: spdOf(e) * rand(0.85, 1.15) }))).sort((a, b) => b.s - a.s);
    for (const o of order) {
      if (!o.f.alive) continue;
      if (o.f.st.sleep) { await msg(`${o.f.name} is ${o.f.isParty ? 'fast asleep' : 'on hold'}...`, 0.7); continue; }
      if (o.f.isParty) {
        if (o.c.t === 'bash') await doBash(o.f, o.c.target);
        else if (o.c.t === 'skill') await doSkill(o.f, o.c.id, o.c.target || o.f);
        else if (o.c.t === 'item') await doItem(o.f, o.c.id, o.c.target);
        else if (o.c.t === 'encore') await doEncore(o.f);
      } else await enemyAct(o.f);
      hud();
      if (!living(foes).length) { result = 'win'; break; }
      if (!living(party).length) { result = 'lose'; break; }
    }
    // end of round upkeep
    for (const f of party.concat(foes)) for (const k of ['sleep', 'def', 'atk']) if (f.st[k] > 0) { f.st[k]--; if (k === 'sleep' && !f.st[k] && f.alive) await msg(`${f.name} woke up!`, 0.6); }
    hud();
  }

  // ----- aftermath
  pointAt = null;
  if (result === 'win') {
    g.music(null); audio.sfx('win');
    const xp = foes.reduce((a, e) => a + e.d.xp, 0), money = foes.reduce((a, e) => a + e.d.money, 0);
    await msg('YOU WON!', 1.3); s.money += money;
    await msg(`Gained ${xp} XP and found $${money}.`, 1.4);
    for (const m of party) {
      if (!m.alive) continue; m.c.xp += xp;
      while (m.c.xp >= xpNext(m.c.lvl)) {
        m.c.xp -= xpNext(m.c.lvl); const before = knownSkills(m.c), h0 = maxHp(m.c), s0 = maxSp(m.c);
        m.c.lvl++; m.c.hp += maxHp(m.c) - h0; m.c.sp += maxSp(m.c) - s0; hud(); audio.sfx('level');
        await msg(`${m.name} grew to level ${m.c.lvl}!`, 1.3);
        for (const k of knownSkills(m.c)) if (!before.includes(k)) await msg(`${m.name} figured out a new Tune: ${SKILLS[k].name}!`, 1.5);
      }
    }
    for (const e of foes) for (const [it, ch] of e.d.drops || []) if (Math.random() < ch) { s.inv[it] = (s.inv[it] || 0) + 1; await msg(`${e.name} dropped a ${ITEMS[it].name}!`, 1.1); }
  } else if (result === 'lose') { g.music(null); await msg('Everything goes quiet...', 1.6); }
  party.forEach(m => { if (result !== 'lose' && m.c.hp <= 0) m.c.hp = 1; });
  await ui.fade(1, 0.3);
  for (const e of foes) { bd.scene.remove(e.obj); e.obj.userData.mesh.geometry.dispose(); e.obj.userData.mesh.material.dispose(); }
  foes = []; cardsEl.style.display = 'none'; grooveEl.style.display = 'none'; msgEl.style.display = 'none'; beatEl.style.display = 'none';
  battle.active = false;
  return result;
}
