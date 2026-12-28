/** Persisted user settings (localStorage, so it works in Electron and the browser). */
import { EMBEDDED_APPS, EMBEDDED_APP_IDS, type EmbeddedAppId } from '../config/apps';
import { BOTS, DEFAULT_BOT, type BotId } from '../config/bots';

export interface Settings {
  userName: string;
  activeBotId: BotId;
  micMuted: boolean;
  clock24h: boolean;
  /** Simulated replies instead of calling the webhook. */
  demoMode: boolean;
  /** Which live service answers when Demo Mode is off. */
  liveBackend: 'grok' | 'webhook';
  /** OpenAI-style chat API. Defaults to xAI; any compatible server works. */
  grokBaseUrl: string;
  /** Stored in plain text on this device, like the webhook token. */
  grokApiKey: string;
  grokModel: string;
  webhookUrl: string;
  /** Stored in plain text on this device. Move to the OS keychain before shipping. */
  webhookToken: string;
  speakReplies: boolean;
  appUrls: Record<EmbeddedAppId, string>;
  /** Seconds of inactivity before the night dimmer. 0 = never. */
  idleSeconds: number;
  /** Seconds after a reply before the drawer closes itself. 0 = stay open. */
  autoDismissSeconds: number;
}

export const DEFAULT_GROK_BASE_URL = 'https://api.x.ai/v1';
/** xAI renames models over time; Settings can list the ones your key can use. */
export const DEFAULT_GROK_MODEL = 'grok-4';

const STORAGE_KEY = 'oney-hub.settings.v1';

export function defaultAppUrls(): Record<EmbeddedAppId, string> {
  return Object.fromEntries(EMBEDDED_APP_IDS.map((id) => [id, EMBEDDED_APPS[id].defaultUrl])) as Record<
    EmbeddedAppId,
    string
  >;
}

export function defaultSettings(): Settings {
  return {
    userName: 'Adam',
    activeBotId: DEFAULT_BOT,
    micMuted: false,
    clock24h: false,
    demoMode: true,
    liveBackend: 'grok',
    grokBaseUrl: DEFAULT_GROK_BASE_URL,
    grokApiKey: '',
    grokModel: DEFAULT_GROK_MODEL,
    webhookUrl: '',
    webhookToken: '',
    speakReplies: false,
    appUrls: defaultAppUrls(),
    idleSeconds: 300,
    autoDismissSeconds: 10,
  };
}

export function loadSettings(): Settings {
  const base = defaultSettings();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw) as Partial<Settings>;
    const merged: Settings = { ...base, ...saved, appUrls: { ...base.appUrls, ...saved.appUrls } };
    if (!BOTS.some((b) => b.id === merged.activeBotId)) merged.activeBotId = DEFAULT_BOT;
    return merged;
  } catch {
    return base;
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* storage unavailable - settings just won't persist */
  }
}

/** Accepts "youtube.com/tv" and returns a loadable URL, or null if it cannot be one. */
export function normaliseUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withScheme);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : null;
  } catch {
    return null;
  }
}
