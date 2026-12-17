// Home-screen install for the web build. Captures Chrome's `beforeinstallprompt`
// so Settings can offer an Install button; iOS Safari has no prompt, so it gets
// instructions instead. Native (Capacitor) and already-installed pages show nothing.
import { isNative } from './native';

export type InstallState = 'hidden' | 'prompt' | 'ios';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<(s: InstallState) => void>();
const notify = () => { const s = installState(); for (const l of listeners) l(s); };

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as BeforeInstallPromptEvent; notify(); });
  window.addEventListener('appinstalled', () => { deferred = null; notify(); });
}

/** Pure decision used by the UI and tests. */
export function installDecision(opts: { native: boolean; standalone: boolean; hasPrompt: boolean; ua: string }): InstallState {
  if (opts.native || opts.standalone) return 'hidden';
  if (opts.hasPrompt) return 'prompt';
  const ios = /iPhone|iPad|iPod/i.test(opts.ua) || (/Macintosh/i.test(opts.ua) && /Mobile/i.test(opts.ua));
  const safari = /Safari/i.test(opts.ua) && !/CriOS|FxiOS|EdgiOS|Chrome/i.test(opts.ua);
  return ios && safari ? 'ios' : 'hidden';
}

function standaloneNow(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return Boolean(nav.standalone) || (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches);
}

export function installState(): InstallState {
  if (typeof window === 'undefined') return 'hidden';
  return installDecision({ native: isNative(), standalone: standaloneNow(), hasPrompt: deferred !== null, ua: navigator.userAgent });
}

export function onInstallChange(fn: (s: InstallState) => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

/** Shows the browser's install sheet. Resolves with the user's choice, or 'unavailable' when there is no captured prompt. */
export async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  const ev = deferred;
  if (!ev) return 'unavailable';
  deferred = null;
  try {
    await ev.prompt();
    const { outcome } = await ev.userChoice;
    notify();
    return outcome;
  } catch {
    notify();
    return 'unavailable';
  }
}
