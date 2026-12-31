// Tiny promise-based timing: tweens advance from the main loop, so scripts can `await` animation.
const tasks = [];
export function tween(dur, fn) {
  return new Promise(res => { fn(0); tasks.push({ t: 0, dur: Math.max(dur, 0.0001), fn, res }); });
}
export const wait = d => tween(d, () => {});
export function tick(dt) {
  for (let i = tasks.length - 1; i >= 0; i--) {
    const k = tasks[i]; k.t += dt;
    const p = Math.min(1, k.t / k.dur); k.fn(p);
    if (p >= 1) { tasks.splice(i, 1); k.res(); }
  }
}
