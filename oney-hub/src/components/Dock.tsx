import { DOCK_ITEMS, isEmbeddedApp } from '../config/apps';
import { embeddedApps } from '../services/embeddedApps';
import { useHub } from '../state/store';
import { GrokBar } from './GrokBar';
import { IconButton } from './IconButton';
import { BackIcon, CloseIcon, ReloadIcon, ViewIcon } from './Icons';
import { MicToggle } from './TopBar';

/**
 * Bottom dock. Full size on Home / Dashboard; collapses to a slim single row
 * (with Back / Reload / Close) while an embedded app is on screen, so the user
 * can always get home or summon the bot without leaving the kiosk.
 */
export function Dock() {
  const { view, openView, closeApp } = useHub();
  const slim = isEmbeddedApp(view);

  if (slim) {
    const goBack = () => {
      if (!embeddedApps.get(view)?.back()) openView('home');
    };
    return (
      <nav className="flex h-[104px] shrink-0 items-center gap-3 border-t border-line bg-ink/95 px-6">
        <IconButton label="Back" onClick={goBack}>
          <BackIcon />
        </IconButton>
        <IconButton label="Reload" onClick={() => embeddedApps.get(view)?.reload()}>
          <ReloadIcon />
        </IconButton>
        <IconButton label="Close this app" onClick={() => closeApp(view)}>
          <CloseIcon />
        </IconButton>
        <span className="mx-2 h-10 w-px bg-line" />
        {DOCK_ITEMS.map((item) => (
          <IconButton key={item.id} label={item.label} active={item.id === view} onClick={() => openView(item.id)}>
            <ViewIcon id={item.id} />
          </IconButton>
        ))}
        <span className="mx-2 h-10 w-px bg-line" />
        <GrokBar compact />
        <MicToggle />
      </nav>
    );
  }

  return (
    <nav className="shrink-0 px-12 pb-9">
      <GrokBar />
      <div className="mt-6 grid grid-cols-5 gap-5">
        {DOCK_ITEMS.map((item) => {
          const active = item.id === view;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => openView(item.id)}
              className={`tap relative flex h-[116px] items-center justify-center gap-5 rounded-[26px] border ${
                active ? 'border-cyan/50 bg-cyan/[0.06] text-cyan' : 'surface text-fog hover:text-snow'
              }`}
            >
              <ViewIcon id={item.id} size={40} />
              <span className={`text-[26px] font-medium tracking-tight ${active ? 'text-snow' : ''}`}>{item.label}</span>
              {active && (
                <span className="absolute bottom-0 left-1/2 h-[3px] w-24 -translate-x-1/2 rounded-full bg-cyan shadow-[0_0_16px_var(--color-cyan)]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
