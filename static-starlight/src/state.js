// Saveable game state and the stat maths shared by the world, menus and battles.
import { CHARS, ITEMS } from './data.js';
export const SAVE_KEY = 'static-starlight-save-v1';

export function stat(c, k) {
  const d = CHARS[c.id]; let v = Math.floor(d.base[k] + d.grow[k] * (c.lvl - 1));
  for (const slot of ['weapon', 'charm']) { const it = ITEMS[c.equip[slot]]; if (it && it.bonus && it.bonus[k]) v += it.bonus[k]; }
  return v;
}
export const maxHp = c => stat(c, 'hp');
export const maxSp = c => stat(c, 'sp');
export const xpNext = l => Math.round(10 * Math.pow(l, 1.5));
export const knownSkills = c => CHARS[c.id].skills.filter(([l]) => l <= c.lvl).map(([, s]) => s);

export function mkChar(id, lvl = 1) {
  const c = { id, lvl, xp: 0, hp: 0, sp: 0, equip: { weapon: CHARS[id].weapon || null, charm: null } };
  c.hp = maxHp(c); c.sp = maxSp(c); return c;
}
export function newState() {
  return { v: 1, map: 'home', x: 2.5, y: 2.5, dir: 'down', money: 0, flags: {}, party: ['wren'], chars: { wren: mkChar('wren') }, inv: { juice: 2 }, groove: 0, time: 0 };
}
export function clampChar(c) { c.hp = Math.max(0, Math.min(c.hp, maxHp(c))); c.sp = Math.max(0, Math.min(c.sp, maxSp(c))); }

// Uses an item on a character. Returns a message, or null when it would do nothing. `status` is the battle status, if any.
export function applyItem(c, id, status) {
  const u = ITEMS[id].use, name = CHARS[c.id].name; if (!u) return null;
  if (u.revive) { if (c.hp > 0) return null; c.hp = Math.ceil(maxHp(c) * u.revive); return `${name} is back on their feet!`; }
  if (c.hp <= 0) return null;
  if (u.cure) { if (!status || !status[u.cure]) return null; status[u.cure] = 0; return `${name} is wide awake!`; }
  const h0 = c.hp, s0 = c.sp;
  if (u.hp) c.hp = Math.min(maxHp(c), c.hp + u.hp);
  if (u.sp) c.sp = Math.min(maxSp(c), c.sp + u.sp);
  if (c.hp === h0 && c.sp === s0) return null;
  const parts = []; if (c.hp > h0) parts.push(`${c.hp - h0} HP`); if (c.sp > s0) parts.push(`${c.sp - s0} SP`);
  return `${name} recovered ${parts.join(' and ')}!`;
}

export function saveGame(s) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
export function loadGame() {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.v === 1 && s.chars && s.party) return s; } catch (e) { /* no save */ }
  return null;
}
