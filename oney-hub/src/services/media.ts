/**
 * Media ducking for embedded apps.
 *
 * Each embedded view registers a MediaTarget. When the bot drawer opens we
 * `duck()` every target (pause + mute) and `restore()` them when it closes.
 * Only media that was actually playing is resumed.
 */
export interface MediaTarget {
  pause(tag: string): Promise<void>;
  resume(tag: string): Promise<void>;
}

/** Subset of Electron's <webview> element API that we use. */
export interface WebviewElement extends HTMLElement {
  src: string;
  executeJavaScript(code: string, userGesture?: boolean): Promise<unknown>;
  setAudioMuted(muted: boolean): void;
  canGoBack(): boolean;
  goBack(): void;
  reload(): void;
  loadURL(url: string): Promise<void>;
  getURL(): string;
}

const pauseScript = (tag: string) => `(() => {
  let n = 0;
  document.querySelectorAll('video, audio').forEach((m) => {
    if (!m.paused && !m.ended) { m.dataset['${tag}'] = '1'; m.pause(); n++; }
  });
  return n;
})()`;

const resumeScript = (tag: string) => `(() => {
  let n = 0;
  document.querySelectorAll('video, audio').forEach((m) => {
    if (m.dataset['${tag}']) { delete m.dataset['${tag}']; m.play().catch(() => {}); n++; }
  });
  return n;
})()`;

/** Build a MediaTarget for an Electron <webview>. `isReady` guards calls before dom-ready. */
export function webviewMediaTarget(el: WebviewElement, isReady: () => boolean): MediaTarget {
  return {
    async pause(tag) {
      if (!isReady()) return;
      try {
        await el.executeJavaScript(pauseScript(tag), true);
        // Belt and braces: also silences Web Audio and cross-origin frames.
        el.setAudioMuted(true);
      } catch {
        /* page navigating - nothing to pause */
      }
    },
    async resume(tag) {
      if (!isReady()) return;
      try {
        el.setAudioMuted(false);
        await el.executeJavaScript(resumeScript(tag), true);
      } catch {
        /* ignore */
      }
    },
  };
}

const targets = new Set<MediaTarget>();
const DUCK_TAG = 'oneyDucked';
let ducked = false;

export const media = {
  register(target: MediaTarget): () => void {
    targets.add(target);
    return () => {
      targets.delete(target);
    };
  },

  /** Pause + mute everything that is playing (bot drawer opened). */
  async duck(): Promise<void> {
    if (ducked) return;
    ducked = true;
    await Promise.all([...targets].map((t) => t.pause(DUCK_TAG)));
  },

  /** Resume whatever duck() paused (bot drawer closed). */
  async restore(): Promise<void> {
    if (!ducked) return;
    ducked = false;
    await Promise.all([...targets].map((t) => t.resume(DUCK_TAG)));
  },
};
