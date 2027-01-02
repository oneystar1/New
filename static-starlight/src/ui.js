// DOM interface: dialogue, menus, panels, fades. Every widget returns a promise, so scripts read top to bottom.
import { input } from './input.js';
import { audio } from './audio.js';
import { wait } from './clock.js';

const $ = id => document.getElementById(id);
const layer = $('layer'), dlg = $('dlg'), fadeEl = $('fade'), flashEl = $('flash'), toastEl = $('toast'), panel = $('panel'), banner = $('banner');
const stack = [];   // active widgets; only the top one reads input
let toastT = 0;

export const ui = {
  busy: () => stack.length > 0,
  update(dt) {
    const w = stack[stack.length - 1]; if (w) w.update(dt);
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) toastEl.classList.remove('on'); }
  },

  // One or more pages of dialogue. name may be null for narration.
  async say(name, pages, opts = {}) {
    for (const p of [].concat(pages)) await page(name, String(p), opts);
    dlg.style.display = 'none';
  },

  // A vertical menu. options: strings or { label, right, disabled, desc }. Resolves to the index, or -1 on cancel.
  choose(options, { title = '', cancel = false, cls = 'm-center', index = 0, onMove = null, hot = null } = {}) {
    return new Promise(res => {
      const opts = options.map(o => (typeof o === 'string' ? { label: o } : o));
      if (cancel) opts.push({ label: '< Back', back: true });
      const box = document.createElement('div'); box.className = 'win menu ' + cls;
      if (title) { const t = document.createElement('div'); t.className = 'ttl'; t.textContent = title; box.appendChild(t); }
      let sel = Math.min(Math.max(index, 0), opts.length - 1);
      const hasDesc = opts.some(o => o.desc); let descEl = null;
      const rows = opts.map((o, i) => {
        const r = document.createElement('div'); r.className = 'opt tap' + (o.disabled ? ' dis' : '');
        const a = document.createElement('span'); a.textContent = o.label; r.appendChild(a);
        if (o.right != null) { const b = document.createElement('span'); b.className = 'r'; b.textContent = o.right; r.appendChild(b); }
        // a quick tap picks the row; holding it only highlights it, so its description can be read first
        let downAt = 0;
        r.addEventListener('pointerdown', () => { downAt = performance.now(); if (sel !== i) { sel = i; paint(); } });
        r.addEventListener('click', () => { sel = i; paint(); if (hasDesc && performance.now() - downAt > 450) return; pick(); });
        box.appendChild(r); return r;
      });
      if (hasDesc) { descEl = document.createElement('div'); descEl.className = 'desc'; box.appendChild(descEl); }
      const paint = () => {
        rows.forEach((r, i) => r.classList.toggle('sel', i === sel));
        if (descEl) descEl.textContent = opts[sel].desc || '';
        rows[sel].scrollIntoView({ block: 'nearest' });
        if (onMove) onMove(opts[sel].back ? -1 : sel);
      };
      const done = v => { stack.splice(stack.indexOf(w), 1); box.remove(); if (onMove) onMove(-1); res(v); };
      const pick = () => {
        const o = opts[sel];
        if (o.back) { audio.sfx('cancel'); return done(-1); }
        if (o.disabled) { audio.sfx('buzz'); return; }
        audio.sfx('ok'); done(sel);
      };
      const w = {
        update() {
          for (const k in hot || {}) if (input.pressed(k)) { sel = hot[k]; paint(); pick(); return; }
          if (input.pressed('up')) { sel = (sel + opts.length - 1) % opts.length; audio.sfx('move'); paint(); }
          else if (input.pressed('down')) { sel = (sel + 1) % opts.length; audio.sfx('move'); paint(); }
          else if (input.pressed('a')) pick();
          else if ((input.pressed('b') || input.pressed('menu')) && cancel) { audio.sfx('cancel'); done(-1); }
        },
      };
      layer.appendChild(box); paint(); stack.push(w);
    });
  },

  // A read-only panel of HTML; any button closes it.
  info(html) {
    return new Promise(res => {
      panel.innerHTML = html; panel.style.display = 'block';
      const w = { update() { if (input.confirm() || input.pressed('b') || input.pressed('menu')) { stack.splice(stack.indexOf(w), 1); panel.style.display = 'none'; audio.sfx('cancel'); res(); } } };
      stack.push(w);
    });
  },

  toast(text, secs = 2.2) { toastEl.textContent = text; toastEl.classList.add('on'); toastT = secs; },
  async fade(on, dur = 0.35) { fadeEl.style.transitionDuration = dur + 's'; fadeEl.style.opacity = on ? 1 : 0; await wait(dur + 0.03); },
  async flash(n = 1) { for (let i = 0; i < n; i++) { flashEl.style.opacity = .85; await wait(0.06); flashEl.style.opacity = 0; await wait(0.07); } },

  banner(big, sub) {
    return new Promise(res => {
      banner.firstElementChild.textContent = big; banner.lastElementChild.textContent = sub || ''; banner.style.display = 'flex';
      let t = 0;
      const w = { update(dt) { t += dt; if (t > 1 && input.confirm()) { stack.splice(stack.indexOf(w), 1); banner.style.display = 'none'; res(); } } };
      stack.push(w);
    });
  },
};

function page(name, text, opts) {
  return new Promise(res => {
    const who = dlg.querySelector('.who'), txt = dlg.querySelector('.txt'), more = dlg.querySelector('.more');
    dlg.style.display = 'block'; dlg.classList.toggle('top', !!opts.top);
    who.style.display = name ? 'block' : 'none'; who.textContent = name || '';
    txt.textContent = ''; more.style.display = 'none'; const hint = dlg.querySelector('.hint'); hint.classList.remove('on');
    let n = 0, acc = 0, t = 0;
    const w = {
      update(dt) {
        t += dt;
        const press = input.confirm() || input.pressed('b');
        if (n < text.length) {
          acc += dt * (input.held('b') ? 160 : 52);
          const add = press && t > 0.1 ? text.length : Math.floor(acc);
          if (add > 0) {
            acc -= Math.floor(acc); const before = n; n = Math.min(text.length, n + add); txt.textContent = text.slice(0, n);
            if ((n >> 1) !== (before >> 1) && text[n - 1] !== ' ') audio.sfx('text');
          }
          if (n >= text.length) { more.style.display = 'block'; hint.classList.add('on'); }
        } else if (press) { stack.splice(stack.indexOf(w), 1); audio.sfx('move'); res(); }
      },
    };
    stack.push(w);
  });
}
