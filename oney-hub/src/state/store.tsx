/** App-wide state: settings, current view, assistant drawer, dimmer, window mode. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { isEmbeddedApp, type EmbeddedAppId, type ViewId } from '../config/apps';
import { platform } from '../services/platform';
import { defaultSettings, loadSettings, saveSettings, type Settings } from './settings';

export type AssistantPhase = 'idle' | 'listening' | 'thinking' | 'speaking';
export type AssistantTrigger = 'tap' | 'key' | 'wake';
/** Drives every glow colour in the UI (see index.css). */
export type HubStatus = 'ready' | 'listening' | 'thinking' | 'muted';

interface AssistantState {
  open: boolean;
  phase: AssistantPhase;
  trigger: AssistantTrigger;
  /** Increments on every open so effects can tell two sessions apart. */
  session: number;
}

export interface HubState {
  settings: Settings;
  updateSettings(patch: Partial<Settings>): void;
  resetSettings(): void;

  view: ViewId;
  /** Embedded apps that are loaded (kept alive in the background for fast return). */
  openedApps: EmbeddedAppId[];
  openView(id: ViewId): void;
  closeApp(id: EmbeddedAppId): void;

  settingsOpen: boolean;
  setSettingsOpen(open: boolean): void;

  dimmed: boolean;
  setDimmed(dimmed: boolean): void;

  kiosk: boolean;
  toggleKiosk(): void;

  assistant: AssistantState;
  status: HubStatus;
  openAssistant(trigger: AssistantTrigger): void;
  closeAssistant(): void;
  setPhase(phase: AssistantPhase): void;
}

const HubContext = createContext<HubState | null>(null);

export function HubProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [view, setView] = useState<ViewId>('home');
  const [openedApps, setOpenedApps] = useState<EmbeddedAppId[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dimmed, setDimmed] = useState(false);
  const [kiosk, setKiosk] = useState(false);
  const [assistant, setAssistant] = useState<AssistantState>({
    open: false,
    phase: 'idle',
    trigger: 'tap',
    session: 0,
  });

  useEffect(() => saveSettings(settings), [settings]);

  useEffect(() => {
    void platform.getKiosk().then(setKiosk);
    return platform.onKioskChange(setKiosk);
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })), []);
  const resetSettings = useCallback(() => setSettings(defaultSettings()), []);

  const openView = useCallback((id: ViewId) => {
    setView(id);
    if (isEmbeddedApp(id)) setOpenedApps((apps) => (apps.includes(id) ? apps : [...apps, id]));
  }, []);

  const closeApp = useCallback((id: EmbeddedAppId) => {
    setOpenedApps((apps) => apps.filter((a) => a !== id));
    setView((v) => (v === id ? 'home' : v));
  }, []);

  const openAssistant = useCallback((trigger: AssistantTrigger) => {
    setDimmed(false);
    setAssistant((a) => (a.open ? a : { open: true, phase: 'idle', trigger, session: a.session + 1 }));
  }, []);
  const closeAssistant = useCallback(() => setAssistant((a) => ({ ...a, open: false, phase: 'idle' })), []);
  const setPhase = useCallback(
    (phase: AssistantPhase) => setAssistant((a) => (a.open && a.phase !== phase ? { ...a, phase } : a)),
    [],
  );
  const toggleKiosk = useCallback(() => void platform.toggleKiosk(), []);

  const status: HubStatus =
    assistant.phase === 'thinking'
      ? 'thinking'
      : settings.micMuted
        ? 'muted'
        : assistant.phase === 'listening'
          ? 'listening'
          : 'ready';

  const value = useMemo<HubState>(
    () => ({
      settings,
      updateSettings,
      resetSettings,
      view,
      openedApps,
      openView,
      closeApp,
      settingsOpen,
      setSettingsOpen,
      dimmed,
      setDimmed,
      kiosk,
      toggleKiosk,
      assistant,
      status,
      openAssistant,
      closeAssistant,
      setPhase,
    }),
    [settings, updateSettings, resetSettings, view, openedApps, openView, closeApp, settingsOpen, dimmed, kiosk, toggleKiosk, assistant, status, openAssistant, closeAssistant, setPhase],
  );

  return <HubContext.Provider value={value}>{children}</HubContext.Provider>;
}

export function useHub(): HubState {
  const ctx = useContext(HubContext);
  if (!ctx) throw new Error('useHub must be used inside <HubProvider>');
  return ctx;
}
