/**
 * Oney Hub - Electron main process.
 *
 * Responsibilities (kept deliberately small so the renderer stays portable):
 *  - create the single kiosk window (preview window or 1920x1200 kiosk fullscreen)
 *  - global keyboard shortcuts that must work even while an embedded app has focus
 *  - lock down embedded <webview> guests (no node, no popups, persistent login session)
 *  - proxy the bot webhook call so it is not subject to browser CORS
 */
import { app, BrowserWindow, components, ipcMain, Menu, session, shell, type WebContents } from 'electron';
import path from 'node:path';

const DESIGN = { width: 1920, height: 1200 };
const PREVIEW = { width: 1280, height: 800 };
/** Embedded apps share one persistent session so logins survive restarts. */
const APP_PARTITION = 'persist:oney-apps';

const DEV_URL = process.env.ONEY_DEV_URL;
const startInKiosk = process.argv.includes('--kiosk') || process.env.ONEY_KIOSK === '1';

let win: BrowserWindow | null = null;

/**
 * Widevine DRM (needed by Apple Music, Spotify and protected video).
 * The castLabs Electron build downloads the Widevine CDM on first launch.
 * We never block startup on it: the kiosk must boot offline too.
 */
interface DrmState {
  state: 'unsupported' | 'installing' | 'ready' | 'failed';
  version?: string;
  detail?: string;
}
let drm: DrmState = { state: 'unsupported', detail: 'This Electron build has no Widevine support.' };

function initDrm(): void {
  // `components` only exists in the castLabs build; stock Electron leaves it undefined.
  if (!components) return;
  drm = { state: 'installing' };
  // Offline, the download can wait forever; report that instead of spinning.
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('Timed out downloading the Widevine module. Check the internet connection and restart.')), 90_000),
  );
  Promise.race([components.whenReady(), timeout])
    .then(() => {
      const cdm = components.status()[components.WIDEVINE_CDM_ID];
      drm = { state: 'ready', version: cdm?.version ?? undefined };
    })
    .catch((err: unknown) => {
      const errors = (err as { errors?: { message?: string }[] }).errors;
      drm = {
        state: 'failed',
        detail: errors?.map((e) => e.message).join('; ') || (err instanceof Error ? err.message : String(err)),
      };
    })
    .finally(() => win?.webContents.send('oney:drm', drm));
}

// Let the drawer resume paused media without needing a fresh touch.
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

function isKiosk(): boolean {
  return !!win && (win.isKiosk() || win.isFullScreen());
}

function sendMode(): void {
  win?.webContents.send('oney:mode', { kiosk: isKiosk() });
}

function setKiosk(on: boolean): void {
  if (!win) return;
  if (on) {
    win.setAspectRatio(0);
    win.setKiosk(true);
  } else {
    win.setKiosk(false);
    win.setFullScreen(false);
    win.setContentSize(PREVIEW.width, PREVIEW.height);
    win.setAspectRatio(DESIGN.width / DESIGN.height);
    win.center();
  }
  // Fullscreen transitions are async on some window managers; report twice.
  sendMode();
  setTimeout(sendMode, 400);
}

/**
 * Shortcuts handled in the main process so they work no matter which
 * webContents (host UI or an embedded site) currently has keyboard focus.
 */
function attachShortcuts(contents: WebContents): void {
  contents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || input.isAutoRepeat) return;
    const mod = input.control || input.meta;
    const key = input.key.toLowerCase();

    if (input.key === 'F11' || (mod && input.shift && key === 'f')) {
      event.preventDefault();
      setKiosk(!isKiosk());
    } else if (mod && key === ' ') {
      // Ctrl/Cmd+Space: summon the bot from anywhere, including inside YouTube etc.
      event.preventDefault();
      win?.webContents.send('oney:shortcut', 'toggle-bot');
    } else if (mod && key === 'h') {
      event.preventDefault();
      win?.webContents.send('oney:shortcut', 'home');
    } else if (mod && key === 'q') {
      event.preventDefault();
      app.quit();
    } else if (mod && input.shift && key === 'i' && !app.isPackaged) {
      event.preventDefault();
      win?.webContents.toggleDevTools();
    }
  });
}

function createWindow(): void {
  win = new BrowserWindow({
    width: PREVIEW.width,
    height: PREVIEW.height,
    useContentSize: true,
    minWidth: 640,
    minHeight: 400,
    backgroundColor: '#0B0E12',
    autoHideMenuBar: true,
    show: false,
    title: 'Oney Hub',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: true,
    },
  });
  win.setAspectRatio(DESIGN.width / DESIGN.height);

  win.once('ready-to-show', () => {
    win?.show();
    if (startInKiosk) setKiosk(true);
  });
  win.on('enter-full-screen', sendMode);
  win.on('leave-full-screen', sendMode);
  win.on('closed', () => {
    win = null;
  });

  // The host UI never navigates away or opens windows; external links go to the OS browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) void shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    if (DEV_URL && url.startsWith(DEV_URL)) return;
    event.preventDefault();
  });

  if (DEV_URL) void win.loadURL(DEV_URL);
  else void win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
}

app.on('web-contents-created', (_event, contents) => {
  attachShortcuts(contents);

  // Harden every <webview> before it attaches.
  contents.on('will-attach-webview', (_e, webPreferences, params) => {
    delete webPreferences.preload;
    webPreferences.nodeIntegration = false;
    webPreferences.contextIsolation = true;
    webPreferences.sandbox = true;
    params.partition = APP_PARTITION;
  });

  if (contents.getType() === 'webview') {
    // Keep the user inside the kiosk: popups load in the same embedded view.
    contents.setWindowOpenHandler(({ url }) => {
      if (/^https?:/i.test(url)) void contents.loadURL(url);
      return { action: 'deny' };
    });
  }
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);

  // Present embedded apps with a plain Chrome user agent; several streaming
  // sites refuse to load when they see "Electron" in the UA string.
  const appSession = session.fromPartition(APP_PARTITION);
  appSession.setUserAgent(appSession.getUserAgent().replace(/\s(Electron|oney-hub)\/\S+/g, ''));
  appSession.setPermissionRequestHandler((_wc, permission, callback) => {
    // mediaKeySystem = permission to use DRM (protected media identifier).
    callback(permission === 'fullscreen' || permission === 'media' || permission === 'mediaKeySystem');
  });

  ipcMain.handle('oney:get-mode', () => ({ kiosk: isKiosk() }));
  ipcMain.handle('oney:toggle-kiosk', () => setKiosk(!isKiosk()));
  ipcMain.handle('oney:quit', () => app.quit());
  ipcMain.handle('oney:get-drm', () => drm);

  /** Make the bot's HTTP calls (xAI API or webhook) from Node so CORS does not apply. */
  ipcMain.handle(
    'oney:bot-webhook',
    async (_e, req: { url: string; method?: 'GET' | 'POST'; token?: string; payload?: unknown; timeoutMs?: number }) => {
      let url: URL;
      try {
        url = new URL(req.url);
      } catch {
        return { ok: false, status: 0, body: 'Invalid webhook URL' };
      }
      if (url.protocol !== 'https:' && url.protocol !== 'http:') {
        return { ok: false, status: 0, body: 'Webhook URL must be http(s)' };
      }
      try {
        const res = await fetch(url, {
          method: req.method ?? 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(req.token ? { Authorization: `Bearer ${req.token}` } : {}),
          },
          body: req.method === 'GET' ? undefined : JSON.stringify(req.payload),
          signal: AbortSignal.timeout(req.timeoutMs ?? 60_000),
        });
        return { ok: res.ok, status: res.status, body: await res.text() };
      } catch (err) {
        return { ok: false, status: 0, body: err instanceof Error ? err.message : String(err) };
      }
    },
  );

  createWindow();
  initDrm();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => app.quit());
