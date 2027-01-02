// Pause menu, shop and the small screens that hang off them.
import { ui } from './ui.js';
import { audio } from './audio.js';
import { CHARS, ITEMS, SKILLS } from './data.js';
import { stat, maxHp, maxSp, xpNext, knownSkills, applyItem, clampChar } from './state.js';
import { GESTURES } from './input.js';
import { goal } from './maps.js';
import { world } from './world.js';

const bonusText = it => Object.entries(it.bonus || {}).map(([k, v]) => `${k.toUpperCase()}+${v}`).join(' ');

export async function pauseMenu(g) {
  const s = g.s; let idx = 0;
  for (;;) {
    idx = await ui.choose(['Party', 'Items', 'Equip', 'Sound: ' + (audio.muted ? 'Off' : 'On'), 'How to play'], { title: `$${s.money}  |  ${goal(g, world.id)}`, cancel: true, cls: 'm-right', index: idx });
    if (idx < 0) return;
    if (idx === 0) await ui.info(s.party.map(id => {
      const c = s.chars[id], d = CHARS[id];
      return `<h3>${d.name} &nbsp; Lv ${c.lvl}</h3><div class="row"><span>HP ${c.hp}/${maxHp(c)}</span><span>SP ${c.sp}/${maxSp(c)}</span><span>ATK ${stat(c, 'atk')}</span><span>DEF ${stat(c, 'def')}</span><span>SPD ${stat(c, 'spd')}</span><span>LUCK ${stat(c, 'luck')}</span></div>
        <div class="dim">Next level in ${xpNext(c.lvl) - c.xp} XP</div><div class="dim">${ITEMS[c.equip.weapon]?.name || 'Bare hands'} / ${ITEMS[c.equip.charm]?.name || 'No charm'}</div>
        <div>Tunes: ${knownSkills(c).map(k => SKILLS[k].name).join(', ')}</div>`;
    }).join('<hr>'));
    if (idx === 1) await itemsMenu(g);
    if (idx === 2) await equipMenu(g);
    if (idx === 3) audio.toggleMute();
    if (idx === 4) await ui.info(`<h3>How to play</h3>
      <div>Touch: drag anywhere to walk (push far to run). A talks and confirms, B cancels (hold to run), X opens Items, Y opens this menu. You can also tap the screen to talk and tap menu rows to pick them.</div><div class="dim">${GESTURES.map(x => x.name).join('<br>')}</div><hr>
      <div>Keyboard: arrows or WASD to move, Z / Space to confirm, X / Shift to cancel or run, V for Items, Esc for this menu, M to mute.</div><hr>
      <div>Gamepad: stick or d-pad to move, A confirm, B cancel or run, X Items, Y / Start for this menu.</div><hr>
      <div>In battle, press confirm (or tap) as the ring closes on a Bash to land it ON BEAT for extra damage and Groove. When an enemy attacks, a blue ring closes on your party: press in time to GUARD and take much less damage. Fill the Groove meter for an ENCORE.</div>
      <div class="dim">Blue mailboxes save the game. It also saves whenever you change area.</div>`);
  }
}

export async function itemsMenu(g) {
  const s = g.s; let idx = 0;
  for (;;) {
    const ids = Object.keys(s.inv);
    if (!ids.length) { await g.say(null, 'The backpack is empty. There is a single crumb.'); return; }
    idx = await ui.choose(ids.map(k => ({ label: ITEMS[k].name, right: 'x' + s.inv[k], desc: (ITEMS[k].slot ? `[${bonusText(ITEMS[k])}] ` : '') + ITEMS[k].desc, disabled: !ITEMS[k].use })), { title: 'Items', cancel: true, index: idx });
    if (idx < 0) return;
    const id = ids[idx];
    const t = await ui.choose(s.party.map(p => ({ label: CHARS[p].name, right: `${s.chars[p].hp}/${maxHp(s.chars[p])}` })), { title: 'Use on', cancel: true });
    if (t < 0) continue;
    const r = applyItem(s.chars[s.party[t]], id);
    if (r) { s.inv[id]--; if (!s.inv[id]) delete s.inv[id]; audio.sfx('heal'); ui.toast(r); } else { audio.sfx('buzz'); ui.toast('It would have no effect.'); }
  }
}

async function equipMenu(g) {
  const s = g.s;
  for (;;) {
    const p = await ui.choose(s.party.map(id => CHARS[id].name), { title: 'Equip who?', cancel: true });
    if (p < 0) return;
    const c = s.chars[s.party[p]];
    for (;;) {
      const slot = await ui.choose([{ label: 'Weapon', right: ITEMS[c.equip.weapon]?.name || '-' }, { label: 'Charm', right: ITEMS[c.equip.charm]?.name || '-' }], { title: CHARS[c.id].name, cancel: true });
      if (slot < 0) break;
      const key = slot ? 'charm' : 'weapon';
      const fits = Object.keys(s.inv).filter(k => ITEMS[k].slot === key && (!ITEMS[k].who || ITEMS[k].who === c.id));
      const opts = fits.map(k => ({ label: ITEMS[k].name, right: bonusText(ITEMS[k]), desc: ITEMS[k].desc }));
      if (c.equip[key]) opts.push({ label: 'Take off', desc: 'Put the ' + ITEMS[c.equip[key]].name + ' back in the backpack.' });
      if (!opts.length) { ui.toast('Nothing to equip there.'); continue; }
      const j = await ui.choose(opts, { title: key === 'weapon' ? 'Weapon' : 'Charm', cancel: true });
      if (j < 0) continue;
      const old = c.equip[key];
      if (j < fits.length) { c.equip[key] = fits[j]; s.inv[fits[j]]--; if (!s.inv[fits[j]]) delete s.inv[fits[j]]; } else c.equip[key] = null;
      if (old) s.inv[old] = (s.inv[old] || 0) + 1;
      clampChar(c); audio.sfx('ok');
    }
  }
}

export async function shop(g, stock) {
  const s = g.s; let idx = 0;
  for (;;) {
    idx = await ui.choose(stock.map(k => ({ label: ITEMS[k].name, right: '$' + ITEMS[k].price, disabled: s.money < ITEMS[k].price, desc: (ITEMS[k].slot ? `[${bonusText(ITEMS[k])}${ITEMS[k].who ? ', ' + CHARS[ITEMS[k].who].name + ' only' : ''}] ` : '') + ITEMS[k].desc + (s.inv[k] ? ` (You have ${s.inv[k]}.)` : '') })), { title: `Corner Mart   $${s.money}`, cancel: true, index: idx });
    if (idx < 0) return;
    const k = stock[idx]; s.money -= ITEMS[k].price; s.inv[k] = (s.inv[k] || 0) + 1; audio.sfx('chest'); ui.toast(`Bought a ${ITEMS[k].name}.`);
    if (ITEMS[k].key) stock.splice(idx, 1);
  }
}
