/**
 * Thin wrapper around the Electron preload bridge (electron/preload.ts).
 * Everything else in the renderer talks to `platform`, never to `window.oney`,
 * so the UI also runs in a plain browser tab (`npm run dev:web`).
 */
export interface WebhookResult {
  ok: boolean;
  status: number;
  body: string;
}

export interface DrmState {
  state: 'unsupported' | 'installing' | 'ready' | 'failed';
  version?: string;
  detail?: string;
}

export interface OneyBridge {
  isElectron: true;
  platform: string;
  arch: string;
  getMode(): Promise<{ kiosk: boolean }>;
  toggleKiosk(): Promise<void>;
  quit(): Promise<void>;
  getDrm(): Promise<DrmState>;
  onDrm(cb: (drm: DrmState) => void): () => void;
  botWebhook(req: { url: string; method?: 'GET' | 'POST'; token?: string; payload?: unknown; timeoutMs?: number }): Promise<WebhookResult>;
  onMode(cb: (mode: { kiosk: boolean }) => void): () => void;
  onShortcut(cb: (name: string) => void): () => void;
}

declare global {
  interface Window {
    oney?: OneyBridge;
  }
}

const bridge = typeof window !== 'undefined' ? window.oney : undefined;

export const platform = {
  isElectron: !!bridge,
  label: bridge ? `Electron · ${bridge.platform}/${bridge.arch}` : 'Browser preview',
  bridge,

  async getKiosk(): Promise<boolean> {
    if (bridge) return (await bridge.getMode()).kiosk;
    return !!document.fullscreenElement;
  },

  async toggleKiosk(): Promise<void> {
    if (bridge) return bridge.toggleKiosk();
    // Browser fallback: the Fullscreen API is the closest thing to kiosk mode.
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen().catch(() => undefined);
  },

  onKioskChange(cb: (kiosk: boolean) => void): () => void {
    if (bridge) return bridge.onMode((m) => cb(m.kiosk));
    const fn = () => cb(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', fn);
    return () => document.removeEventListener('fullscreenchange', fn);
  },

  onShortcut(cb: (name: string) => void): () => void {
    return bridge ? bridge.onShortcut(cb) : () => undefined;
  },
};
