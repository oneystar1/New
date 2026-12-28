import { useEffect, useRef, useState } from 'react';
import { EMBEDDED_APPS, isEmbeddedApp, type EmbeddedAppId } from '../config/apps';
import { embeddedApps } from '../services/embeddedApps';
import { media, webviewMediaTarget, type WebviewElement } from '../services/media';
import { platform } from '../services/platform';
import { useHub } from '../state/store';

const HIDE_TAG = 'oneyHidden';

interface FrameProps {
  id: EmbeddedAppId;
  url: string;
  active: boolean;
}

/** One embedded site in an Electron <webview>. Stays mounted while hidden. */
function WebviewFrame({ id, url, active }: FrameProps) {
  const ref = useRef<WebviewElement>(null);
  const ready = useRef(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const app = EMBEDDED_APPS[id];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const target = webviewMediaTarget(el, () => ready.current);

    const onReady = () => {
      ready.current = true;
    };
    const onStart = () => setLoading(true);
    const onStop = () => setLoading(false);
    const onFail = (e: Event) => {
      const ev = e as Event & { errorCode: number; errorDescription: string; isMainFrame: boolean };
      if (!ev.isMainFrame || ev.errorCode === -3) return; // -3 = navigation aborted, not an error
      setLoading(false);
      setError(ev.errorDescription || `Error ${ev.errorCode}`);
    };
    const onNavigate = () => setError(null);

    el.addEventListener('dom-ready', onReady);
    el.addEventListener('did-start-loading', onStart);
    el.addEventListener('did-stop-loading', onStop);
    el.addEventListener('did-fail-load', onFail);
    el.addEventListener('did-navigate', onNavigate);

    const offMedia = media.register(target);
    const offControls = embeddedApps.register(id, {
      back() {
        if (!ready.current || !el.canGoBack()) return false;
        el.goBack();
        return true;
      },
      reload() {
        setError(null);
        if (ready.current) el.reload();
      },
    });

    return () => {
      el.removeEventListener('dom-ready', onReady);
      el.removeEventListener('did-start-loading', onStart);
      el.removeEventListener('did-stop-loading', onStop);
      el.removeEventListener('did-fail-load', onFail);
      el.removeEventListener('did-navigate', onNavigate);
      offMedia();
      offControls();
    };
  }, [id]);

  // Video apps pause when you leave them; music apps keep playing in the background.
  useEffect(() => {
    const el = ref.current;
    if (!el || app.backgroundAudio) return;
    const target = webviewMediaTarget(el, () => ready.current);
    void (active ? target.resume(HIDE_TAG) : target.pause(HIDE_TAG));
  }, [active, app.backgroundAudio]);

  return (
    <div className="absolute inset-0 bg-ink" style={{ visibility: active ? 'visible' : 'hidden' }}>
      <webview
        ref={ref}
        src={url}
        partition="persist:oney-apps"
        // React types this attribute as boolean, but the element needs the string form.
        {...({ allowpopups: 'true' } as object)}
        style={{ width: '100%', height: '100%', display: 'flex' }}
      />
      {loading && !error && <LoadingBar />}
      {error && (
        <div className="absolute inset-0 grid place-items-center bg-ink">
          <div className="surface max-w-[760px] rounded-[28px] p-12 text-center">
            <div className="label text-amber">Could not load {app.name}</div>
            <p className="mt-4 text-[26px] font-light text-snow">{error}</p>
            <p className="mt-2 break-all font-mono text-[17px] text-fog">{url}</p>
            <button
              type="button"
              onClick={() => embeddedApps.get(id)?.reload()}
              className="tap glow-soft mt-8 h-[72px] rounded-full px-10 text-[22px] font-medium text-cyan"
            >
              Try again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Browser-preview fallback. Many sites refuse to be framed; Electron's webview has no such limit. */
function IframeFrame({ id, url, active }: FrameProps) {
  const [nonce, setNonce] = useState(0);
  const app = EMBEDDED_APPS[id];

  useEffect(
    () =>
      embeddedApps.register(id, {
        back: () => false,
        reload: () => setNonce((n) => n + 1),
      }),
    [id],
  );

  return (
    <div className="absolute inset-0 bg-ink" style={{ visibility: active ? 'visible' : 'hidden' }}>
      <div className="absolute inset-0 grid place-items-center">
        <div className="max-w-[900px] text-center">
          <div className="label text-amber">Browser preview</div>
          <p className="mt-4 text-[30px] font-light text-snow">
            {app.name} may refuse to load inside an iframe.
          </p>
          <p className="mt-3 text-[22px] text-fog">
            Run <span className="font-mono text-cyan">npm run dev</span> to open it in the Electron webview, where it
            loads normally and media pauses for the bot.
          </p>
          <p className="mt-6 break-all font-mono text-[17px] text-dim">{url}</p>
        </div>
      </div>
      <iframe
        key={nonce}
        src={url}
        title={app.name}
        className="absolute inset-0 h-full w-full border-0"
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
      />
    </div>
  );
}

function LoadingBar() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] overflow-hidden bg-line">
      <div className="h-full w-1/3 bg-cyan shadow-[0_0_14px_var(--color-cyan)] [animation:load-sweep_1.1s_ease-in-out_infinite]" />
    </div>
  );
}

/** Hosts every opened embedded app; only the current one is visible. */
export function AppHost() {
  const { view, openedApps, settings } = useHub();
  const Frame = platform.isElectron ? WebviewFrame : IframeFrame;
  const visible = isEmbeddedApp(view);

  return (
    <div className="absolute inset-0" style={{ visibility: visible ? 'visible' : 'hidden' }}>
      {openedApps.map((id) => (
        <Frame key={id} id={id} url={settings.appUrls[id]} active={view === id} />
      ))}
    </div>
  );
}
