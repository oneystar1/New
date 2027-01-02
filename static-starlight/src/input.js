// Unified input: keyboard, gamepad and touch feed the same logical buttons.
// Buttons, laid out like an Xbox pad: a (confirm/talk), b (cancel/run), x (items), y = menu, up/down/left/right (edges with auto-repeat).
// Touch gestures live in GESTURES below so new ones can be added one at a time.
import { audio } from './audio.js';

const KEYS = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  KeyZ: 'a', KeyJ: 'a', Space: 'a', Enter: 'a', KeyX: 'b', KeyK: 'b', KeyV: 'x', KeyI: 'x', ShiftLeft: 'b', ShiftRight: 'b', Backspace: 'b',
  Escape: 'menu', KeyC: 'menu', Tab: 'menu',
};
const keyHeld = new Set(), padHeld = new Set(), touchHeld = new Set();
let next = new Set(), now = new Set();
let padPrev = new Set();
const joy = { on: false, x: 0, y: 0, full: false };
const rep = { dir: null, t: 0 };

export const input = {
  ax: 0, ay: 0, run: false, device: 'key',
  pressed: n => now.has(n),
  confirm: () => now.has('a') || now.has('tap'),     // A button, or a tap on empty screen
  held: n => keyHeld.has(n) || padHeld.has(n) || touchHeld.has(n),
  press: n => next.add(n),
  clear() { next.clear(); now.clear(); },
  update(dt) {
    pollPad();
    let x = 0, y = 0;
    if (this.held('left')) x -= 1; if (this.held('right')) x += 1;
    if (this.held('up')) y -= 1; if (this.held('down')) y += 1;
    x += pad.x; y += pad.y;
    if (joy.on) { x += joy.x; y += joy.y; }
    const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
    if (m < 0.18) { x = 0; y = 0; }
    this.ax = x; this.ay = y;
    this.run = this.held('b') || (joy.on && joy.full);
    // direction edges for menus
    let d = null;
    if (Math.abs(y) > 0.5 && Math.abs(y) >= Math.abs(x)) d = y < 0 ? 'up' : 'down';
    else if (Math.abs(x) > 0.5) d = x < 0 ? 'left' : 'right';
    if (d !== rep.dir) { rep.dir = d; rep.t = 0.34; if (d) next.add(d); }
    else if (d) { rep.t -= dt; if (rep.t <= 0) { rep.t = 0.11; next.add(d); } }
    now = next; next = new Set();
  },
};

// ---------- keyboard
addEventListener('keydown', e => {
  if (e.code === 'KeyM') { audio.toggleMute(); return; }
  const k = KEYS[e.code]; if (!k) return;
  e.preventDefault(); audio.unlock(); input.device = 'key';
  if (!e.repeat) { keyHeld.add(k); if (k === 'a' || k === 'b' || k === 'x' || k === 'menu') next.add(k); }
});
addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) keyHeld.delete(k); });
addEventListener('blur', () => { keyHeld.clear(); touchHeld.clear(); });

// ---------- gamepad (standard mapping)
const pad = { x: 0, y: 0 };
const PADMAP = { 0: 'a', 1: 'b', 2: 'x', 3: 'menu', 9: 'menu', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
function pollPad() {
  pad.x = 0; pad.y = 0; padHeld.clear();
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const p of pads) {
    if (!p || !p.connected) continue;
    if (Math.abs(p.axes[0]) > 0.25 || Math.abs(p.axes[1]) > 0.25) { pad.x += p.axes[0]; pad.y += p.axes[1]; input.device = 'pad'; }
    for (const i in PADMAP) if (p.buttons[i] && p.buttons[i].pressed) { padHeld.add(PADMAP[i]); input.device = 'pad'; }
  }
  for (const b of padHeld) if (!padPrev.has(b) && (b === 'a' || b === 'b' || b === 'x' || b === 'menu')) { next.add(b); audio.unlock(); }
  padPrev = new Set(padHeld);
}

// Show the on-screen controls from the first frame on anything with a touchscreen.
if ((navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window || (window.matchMedia && matchMedia('(pointer: coarse)').matches)) { document.body.classList.add('touch'); input.device = 'touch'; }

// ---------- touch gestures
// Each gesture is { name, test(g), fire(g) } evaluated when the last finger lifts.
// g = { fingers: how many went down, moved, ms, x, y, dy: furthest downward travel in px }
export const GESTURES = [
  { name: 'two-finger swipe down: run from battle', test: g => g.fingers >= 2 && g.dy > 70 && g.ms < 900, fire: () => input.press('flee') },
  { name: 'two-finger tap: open menu', test: g => g.fingers >= 2 && !g.moved && g.ms < 450, fire: () => input.press('menu') },
  { name: 'tap: confirm / talk', test: g => g.fingers === 1 && !g.moved && g.ms < 350, fire: () => input.press('tap') },
  { name: 'hold a menu row: read its description before picking', test: () => false, fire: () => {} },   // handled by the menu itself
];
const pts = new Map();
let gest = null, joyId = null;
const joyEl = document.getElementById('joy');
function isUi(t) { return t && t.closest && t.closest('.tap'); }
addEventListener('pointerdown', e => {
  audio.unlock();
  if (e.pointerType === 'touch') { document.body.classList.add('touch'); input.device = 'touch'; }
  if (isUi(e.target)) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  pts.set(e.pointerId, { x0: e.clientX, y0: e.clientY, moved: false });
  if (!gest) gest = { fingers: 0, moved: false, t0: performance.now(), x: e.clientX, y: e.clientY };
  gest.fingers = Math.max(gest.fingers, pts.size);
  if (joyId === null) joyId = e.pointerId;
}, { passive: true });
addEventListener('pointermove', e => {
  const p = pts.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p.x0, dy = e.clientY - p.y0, d = Math.hypot(dx, dy);
  if (d > 12) { p.moved = true; if (gest) gest.moved = true; }
  if (gest) gest.dy = Math.max(gest.dy || 0, dy);
  if (e.pointerId === joyId && p.moved) {
    const R = 52, k = Math.min(1, d / R);
    document.body.classList.add('drag'); joy.on = true; joy.x = dx / (d || 1) * k; joy.y = dy / (d || 1) * k; joy.full = d > R * 1.25;
    if (joyEl) {
      joyEl.style.display = 'block'; joyEl.style.left = p.x0 + 'px'; joyEl.style.top = p.y0 + 'px';
      joyEl.firstElementChild.style.transform = `translate(${joy.x * 40}px,${joy.y * 40}px)`;
    }
  }
}, { passive: true });
function up(e) {
  if (!pts.has(e.pointerId)) return;
  pts.delete(e.pointerId);
  if (e.pointerId === joyId) { document.body.classList.remove('drag'); joyId = null; joy.on = false; joy.x = joy.y = 0; joy.full = false; if (joyEl) joyEl.style.display = 'none'; }
  if (pts.size === 0 && gest) {
    gest.ms = performance.now() - gest.t0;
    if (e.type !== 'pointercancel') for (const g of GESTURES) if (g.test(gest)) { g.fire(gest); break; }
    gest = null;
  }
}
addEventListener('pointerup', up); addEventListener('pointercancel', up);
for (const ev of ['gesturestart', 'contextmenu', 'dblclick']) addEventListener(ev, e => e.preventDefault());
addEventListener('touchmove', e => e.preventDefault(), { passive: false });

// on-screen buttons
for (const b of document.querySelectorAll('.tbtn')) {
  const n = b.dataset.btn;
  b.addEventListener('pointerdown', e => { e.preventDefault(); audio.unlock(); next.add(n); touchHeld.add(n); b.classList.add('on'); });
  const off = () => { touchHeld.delete(n); b.classList.remove('on'); };
  b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
}
