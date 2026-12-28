import { useNow } from '../hooks/useNow';
import { useHub, type HubStatus } from '../state/store';
import { IconButton } from './IconButton';
import { MicIcon, MicOffIcon, MoonIcon, SettingsIcon } from './Icons';

const STATUS_TEXT: Record<HubStatus, string> = {
  ready: 'All systems ready',
  listening: 'Listening',
  thinking: 'Thinking',
  muted: 'Mic muted',
};

export function MicToggle({ size }: { size?: number }) {
  const { settings, updateSettings } = useHub();
  return (
    <IconButton
      label={settings.micMuted ? 'Unmute microphone' : 'Mute microphone'}
      aria-pressed={settings.micMuted}
      tone={settings.micMuted ? 'danger' : 'default'}
      size={size}
      onClick={() => updateSettings({ micMuted: !settings.micMuted })}
    >
      {settings.micMuted ? <MicOffIcon /> : <MicIcon />}
    </IconButton>
  );
}

export function StatusPill() {
  const { status } = useHub();
  return (
    <div className="flex h-14 items-center gap-4 rounded-full border border-line bg-graphite/70 pl-5 pr-7" role="status">
      <span className="status-dot" />
      <span className="text-status font-mono text-[17px] font-medium uppercase tracking-[0.22em]">
        {STATUS_TEXT[status]}
      </span>
    </div>
  );
}

export function TopBar({ title }: { title?: string }) {
  const now = useNow(30_000);
  const { setSettingsOpen, setDimmed } = useHub();
  const date = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <header className="flex h-[112px] shrink-0 items-center justify-between px-12">
      <div className="flex items-center gap-8">
        <div>
          <div className="label !text-[13px] !tracking-[0.3em] text-dim">Oney Hub{title ? ` / ${title}` : ''}</div>
          <div className="mt-1 text-[26px] font-medium tracking-tight text-snow">{date}</div>
        </div>
        <StatusPill />
      </div>
      <div className="flex items-center gap-4">
        <IconButton label="Dim the screen now" onClick={() => setDimmed(true)}>
          <MoonIcon />
        </IconButton>
        <MicToggle />
        <IconButton label="Settings" onClick={() => setSettingsOpen(true)}>
          <SettingsIcon />
        </IconButton>
      </div>
    </header>
  );
}
