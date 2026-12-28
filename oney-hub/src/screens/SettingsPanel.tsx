import { useEffect, useState, type ReactNode } from 'react';
import { CloseIcon, ExpandIcon } from '../components/Icons';
import { IconButton } from '../components/IconButton';
import { Toggle } from '../components/Toggle';
import { EMBEDDED_APPS, EMBEDDED_APP_IDS } from '../config/apps';
import { platform, type DrmState } from '../services/platform';
import { BotClientError, listGrokModels } from '../services/botClient';
import { DEFAULT_GROK_BASE_URL, DEFAULT_GROK_MODEL, defaultAppUrls, normaliseUrl } from '../state/settings';
import { useHub } from '../state/store';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-8 first:border-t-0 first:pt-2">
      <h3 className="label text-cyan">{title}</h3>
      <div className="mt-5 flex flex-col gap-5">{children}</div>
    </section>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[56px] items-center justify-between gap-8">
      <div className="min-w-0">
        <div className="text-[23px] text-snow">{label}</div>
        {hint && <div className="mt-0.5 text-[17px] leading-snug text-fog">{hint}</div>}
      </div>
      {children}
    </div>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onCommit(value: string): string | void;
  placeholder?: string;
  type?: 'text' | 'url' | 'password';
}

/** Text field that saves on blur or Enter. `onCommit` may return a corrected value. */
function Field({ label, value, onCommit, placeholder, type = 'text' }: FieldProps) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commit = () => {
    const corrected = onCommit(draft);
    setDraft(typeof corrected === 'string' ? corrected : draft);
  };
  return (
    <label className="block">
      <span className="text-[19px] text-fog">{label}</span>
      <input
        type={type}
        value={draft}
        placeholder={placeholder}
        spellCheck={false}
        autoComplete="off"
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
        }}
        className="mt-2 h-[68px] w-full rounded-2xl border border-line bg-ink/80 px-6 font-mono text-[20px] text-snow outline-none placeholder:text-dim focus:border-cyan/60"
      />
    </label>
  );
}

function Segmented<T extends number | string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange(v: T): void; label: string }) {
  return (
    <div className="flex shrink-0 rounded-2xl border border-line bg-ink/80 p-1.5" role="radiogroup" aria-label={label}>
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={v === value}
          onClick={() => onChange(v)}
          className={`tap h-[52px] min-w-[72px] rounded-xl px-4 font-mono text-[17px] ${
            v === value ? 'bg-cyan/15 text-cyan shadow-[inset_0_0_0_1px_rgb(56_232_255_/_0.5)]' : 'text-fog'
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

const DRM_TEXT: Record<DrmState['state'], string> = {
  ready: 'Ready',
  installing: 'Downloading the Widevine module…',
  failed: 'Could not install',
  unsupported: 'Not available',
};

/** Shows whether protected playback (Apple Music, Spotify, Plex/YouTube rentals) can work. */
function DrmRow() {
  const [drm, setDrm] = useState<DrmState | null>(null);
  useEffect(() => {
    if (!platform.bridge) return;
    void platform.bridge.getDrm().then(setDrm);
    return platform.bridge.onDrm(setDrm);
  }, []);

  const tone = drm?.state === 'ready' ? 'text-cyan' : drm?.state === 'installing' ? 'text-amber' : 'text-danger';
  const hint = !drm
    ? 'Protected playback needs the Electron app; it is not available in the browser preview.'
    : drm.state === 'ready'
      ? 'Apple Music, Spotify and protected video can play. Reload an app that was opened earlier.'
      : drm.state === 'installing'
        ? 'First launch needs an internet connection. Reload the app once this says Ready.'
        : drm.state === 'failed'
          ? `The Widevine module could not be downloaded (${drm.detail ?? 'unknown error'}). Connect to the internet and restart.`
          : (drm.detail ?? 'Apple Music and Spotify will not play full tracks.');
  return (
    <Row label="Protected playback (Widevine)" hint={hint}>
      <span className={`shrink-0 font-mono text-[17px] uppercase tracking-[0.14em] ${drm ? tone : 'text-fog'}`}>
        {drm ? `${DRM_TEXT[drm.state]}${drm.version ? ` · ${drm.version}` : ''}` : 'Browser'}
      </span>
    </Row>
  );
}

/** xAI connection: key, model, and a test that lists the models the key can use. */
function GrokFields() {
  const { settings, updateSettings } = useHub();
  const [test, setTest] = useState<{ state: 'idle' | 'busy' | 'ok' | 'error'; text?: string; models?: string[] }>({ state: 'idle' });

  const runTest = async () => {
    setTest({ state: 'busy' });
    try {
      const models = await listGrokModels(settings.grokBaseUrl, settings.grokApiKey);
      setTest({ state: 'ok', models, text: `Connected. ${models.length} model${models.length === 1 ? '' : 's'} available. Tap one to use it.` });
    } catch (err) {
      setTest({ state: 'error', text: err instanceof BotClientError ? err.message : 'The test failed.' });
    }
  };

  return (
    <>
      <Field
        type="password"
        label="xAI API key (from console.x.ai, stored on this device)"
        value={settings.grokApiKey}
        placeholder="xai-…"
        onCommit={(v) => updateSettings({ grokApiKey: v.trim() })}
      />
      <Field
        label="Model"
        value={settings.grokModel}
        placeholder={DEFAULT_GROK_MODEL}
        onCommit={(v) => {
          const model = v.trim() || DEFAULT_GROK_MODEL;
          updateSettings({ grokModel: model });
          return model;
        }}
      />
      <Field
        type="url"
        label="API address (leave as is for xAI)"
        value={settings.grokBaseUrl}
        placeholder={DEFAULT_GROK_BASE_URL}
        onCommit={(v) => {
          const url = (normaliseUrl(v) ?? DEFAULT_GROK_BASE_URL).replace(/\/+$/, '');
          updateSettings({ grokBaseUrl: url });
          return url;
        }}
      />
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => void runTest()}
          disabled={test.state === 'busy'}
          className="tap glow-soft h-[60px] shrink-0 rounded-full px-7 text-[19px] font-medium text-cyan disabled:opacity-50"
        >
          {test.state === 'busy' ? 'Testing…' : 'Test connection'}
        </button>
        {test.text && (
          <span role="status" className={`text-[18px] leading-snug ${test.state === 'error' ? 'text-danger' : 'text-fog'}`}>
            {test.text}
          </span>
        )}
      </div>
      {test.models && test.models.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {test.models.map((model) => (
            <button
              key={model}
              type="button"
              aria-pressed={model === settings.grokModel}
              onClick={() => updateSettings({ grokModel: model })}
              className={`tap h-[52px] rounded-full border px-5 font-mono text-[16px] ${
                model === settings.grokModel ? 'border-cyan/70 bg-cyan/10 text-cyan' : 'border-line text-fog'
              }`}
            >
              {model}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export function SettingsPanel() {
  const { settingsOpen, setSettingsOpen, settings, updateSettings, resetSettings, kiosk, toggleKiosk } = useHub();
  const close = () => setSettingsOpen(false);

  return (
    <div className={`absolute inset-0 z-30 ${settingsOpen ? '' : 'pointer-events-none'}`} aria-hidden={!settingsOpen}>
      <div
        onClick={close}
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${settingsOpen ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        role="dialog"
        aria-label="Settings"
        className={`absolute inset-y-0 right-0 flex w-[820px] flex-col border-l border-line bg-[#10151b] shadow-[-40px_0_80px_-20px_rgb(0_0_0_/_0.8)] transition-transform duration-[380ms] ease-[cubic-bezier(0.2,0.85,0.2,1)] ${
          settingsOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <header className="flex h-[112px] shrink-0 items-center justify-between px-10">
          <h2 className="text-[38px] font-medium tracking-tight">Settings</h2>
          <IconButton label="Close settings" onClick={close}>
            <CloseIcon />
          </IconButton>
        </header>

        {/* Only render the form while open so hidden inputs are never focusable. */}
        {settingsOpen && (
          <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-10 pb-12">
            <Section title="Profile">
              <Field
                label="Your name (used in the greeting)"
                value={settings.userName}
                onCommit={(v) => updateSettings({ userName: v.trim() })}
              />
              <Row label="24-hour clock">
                <Toggle label="24-hour clock" checked={settings.clock24h} onChange={(clock24h) => updateSettings({ clock24h })} />
              </Row>
            </Section>

            <Section title="App URLs">
              {EMBEDDED_APP_IDS.map((id) => (
                <Field
                  key={id}
                  type="url"
                  label={EMBEDDED_APPS[id].name}
                  value={settings.appUrls[id]}
                  placeholder={EMBEDDED_APPS[id].defaultUrl}
                  onCommit={(v) => {
                    // Empty or invalid input falls back to the default URL.
                    const url = normaliseUrl(v) ?? EMBEDDED_APPS[id].defaultUrl;
                    updateSettings({ appUrls: { ...settings.appUrls, [id]: url } });
                    return url;
                  }}
                />
              ))}
              <button
                type="button"
                onClick={() => updateSettings({ appUrls: defaultAppUrls() })}
                className="tap h-[60px] self-start rounded-full border border-line px-7 text-[19px] text-fog hover:text-snow"
              >
                Restore default URLs
              </button>
            </Section>

            <Section title="Grok Bot">
              <Row label="Demo Mode" hint="Simulated replies per bot. Turn off to ask the real Grok.">
                <Toggle label="Demo Mode" checked={settings.demoMode} onChange={(demoMode) => updateSettings({ demoMode })} />
              </Row>
              <Row label="When Demo Mode is off, ask">
                <Segmented
                  label="Live service"
                  value={settings.liveBackend}
                  onChange={(liveBackend) => updateSettings({ liveBackend })}
                  options={[['grok', 'xAI Grok'], ['webhook', 'My webhook']]}
                />
              </Row>
              {settings.liveBackend === 'grok' ? (
                <GrokFields />
              ) : (
                <>
              <Field
                  type="url"
                  label="Webhook URL"
                  value={settings.webhookUrl}
                  placeholder="https://your-server.example/grok-bot"
                  onCommit={(v) => {
                    const url = v.trim() ? (normaliseUrl(v) ?? v.trim()) : '';
                    updateSettings({ webhookUrl: url });
                    return url;
                  }}
                />
                <Field
                  type="password"
                  label="Bearer token (stored on this device)"
                  value={settings.webhookToken}
                  placeholder="Paste token"
                  onCommit={(v) => updateSettings({ webhookToken: v.trim() })}
                />
                </>
              )}
              <Row label="Speak replies aloud" hint="Uses the system voice for now. Piper will replace it on the Pi.">
                <Toggle label="Speak replies aloud" checked={settings.speakReplies} onChange={(speakReplies) => updateSettings({ speakReplies })} />
              </Row>
              <Row label="Close the drawer after a reply">
                <Segmented
                  label="Auto-dismiss delay"
                  value={settings.autoDismissSeconds}
                  onChange={(autoDismissSeconds) => updateSettings({ autoDismissSeconds })}
                  options={[[0, 'Never'], [6, '6s'], [10, '10s'], [20, '20s']]}
                />
              </Row>
            </Section>

            <Section title="Display">
              <Row label="Dim when idle" hint="Fades to a minimal clock on Home and Dashboard. Tap to wake.">
                <Segmented
                  label="Idle dimmer delay"
                  value={settings.idleSeconds}
                  onChange={(idleSeconds) => updateSettings({ idleSeconds })}
                  options={[[0, 'Never'], [15, '15s'], [120, '2m'], [300, '5m'], [900, '15m']]}
                />
              </Row>
              <Row
                label={kiosk ? 'Kiosk fullscreen is on' : 'Desktop preview window'}
                hint="Shortcut: F11 or Ctrl/Cmd + Shift + F"
              >
                <button
                  type="button"
                  onClick={toggleKiosk}
                  className="tap glow-soft flex h-[60px] shrink-0 items-center gap-3 rounded-full px-7 text-[19px] font-medium text-cyan"
                >
                  <ExpandIcon size={22} />
                  {kiosk ? 'Exit kiosk' : 'Enter kiosk'}
                </button>
              </Row>
            </Section>

            <Section title="Shortcuts">
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-[19px]">
                {[
                  ['Space', 'Open or close the bot drawer'],
                  ['Ctrl/Cmd + Space', 'Same, even inside an embedded app'],
                  ['Esc', 'Close the drawer, then go Home'],
                  ['Ctrl/Cmd + H', 'Home'],
                  ['F11', 'Kiosk fullscreen / preview window'],
                  ['Ctrl/Cmd + Q', 'Quit'],
                ].map(([key, what]) => (
                  <div key={key} className="contents">
                    <dt className="font-mono text-cyan">{key}</dt>
                    <dd className="text-fog">{what}</dd>
                  </div>
                ))}
              </dl>
            </Section>

            <Section title="About">
              <DrmRow />
              <div className="flex items-center justify-between gap-6">
                <div className="font-mono text-[17px] text-fog">
                  Oney Hub 0.1.0 · {platform.label}
                </div>
                <button
                  type="button"
                  onClick={resetSettings}
                  className="tap h-[60px] shrink-0 rounded-full border border-danger/50 px-7 text-[19px] text-danger"
                >
                  Reset all settings
                </button>
              </div>
            </Section>
          </div>
        )}
      </aside>
    </div>
  );
}
