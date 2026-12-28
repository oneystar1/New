/** Dock destinations. Embedded apps load in a <webview>; the rest are native screens. */
export type EmbeddedAppId = 'youtube' | 'spotify' | 'applemusic' | 'plex';
export type ViewId = 'home' | 'dashboard' | EmbeddedAppId;

export interface EmbeddedApp {
  id: EmbeddedAppId;
  name: string;
  defaultUrl: string;
  /** Keep playing when the user goes back Home (music), instead of pausing (video). */
  backgroundAudio: boolean;
}

export const EMBEDDED_APPS: Record<EmbeddedAppId, EmbeddedApp> = {
  youtube: { id: 'youtube', name: 'YouTube', defaultUrl: 'https://www.youtube.com', backgroundAudio: false },
  spotify: { id: 'spotify', name: 'Spotify', defaultUrl: 'https://open.spotify.com', backgroundAudio: true },
  applemusic: { id: 'applemusic', name: 'Apple Music', defaultUrl: 'https://music.apple.com', backgroundAudio: true },
  plex: { id: 'plex', name: 'Plex', defaultUrl: 'https://app.plex.tv/desktop', backgroundAudio: false },
};

export const EMBEDDED_APP_IDS = Object.keys(EMBEDDED_APPS) as EmbeddedAppId[];

export const DOCK_ITEMS: { id: ViewId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'spotify', label: 'Spotify' },
  { id: 'applemusic', label: 'Apple Music' },
  { id: 'plex', label: 'Plex' },
  { id: 'dashboard', label: 'Dashboard' },
];

export function isEmbeddedApp(id: ViewId): id is EmbeddedAppId {
  return id in EMBEDDED_APPS;
}

/** The stage is designed at this size and scaled to whatever window it gets. */
export const DESIGN_WIDTH = 1920;
export const DESIGN_HEIGHT = 1200;
