// Client crash reporting: uncaught errors and unhandled rejections become
// `client_error` analytics events (same batch pipeline as everything else),
// capped per session and de-duplicated so a render loop cannot flood the server.
import { CONFIG } from '../config';

export const CRASH_CAP = 5;

type Track = (event: string, props: Record<string, string | number | boolean>) => void;

/** Trimmed, serializable description of an error (pure; tested). */
export function crashProps(err: unknown, source: 'error' | 'rejection' | 'render'): Record<string, string | number | boolean> {
  const e = err as { message?: unknown; stack?: unknown; name?: unknown } | null;
  const message = String((e && typeof e === 'object' && e.message) || err || 'unknown').slice(0, 200);
  const stack = e && typeof e === 'object' && typeof e.stack === 'string' ? e.stack.split('\n').slice(0, 4).join(' | ').slice(0, 400) : '';
  const name = e && typeof e === 'object' && typeof e.name === 'string' ? e.name.slice(0, 40) : typeof err;
  return { source, name, message, stack, version: CONFIG.version, path: typeof location !== 'undefined' ? location.pathname.slice(0, 80) : '' };
}

/** Wires window error handlers to `track`. Returns a reporter for React error boundaries. */
export function installCrashReporter(track: Track): (err: unknown, source?: 'error' | 'rejection' | 'render') => void {
  let sent = 0;
  const seen = new Set<string>();
  const report = (err: unknown, source: 'error' | 'rejection' | 'render' = 'error') => {
    if (sent >= CRASH_CAP) return;
    const props = crashProps(err, source);
    const key = `${props.name}:${props.message}`;
    if (seen.has(key)) return;
    seen.add(key);
    sent++;
    try { track('client_error', props); } catch { /* never throw from the reporter */ }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('error', (ev) => report(ev.error ?? ev.message, 'error'));
    window.addEventListener('unhandledrejection', (ev) => report(ev.reason, 'rejection'));
  }
  return report;
}
