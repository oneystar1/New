import { formatClock } from '../components/Clock';
import { isEmbeddedApp } from '../config/apps';
import { useIdle } from '../hooks/useIdle';
import { useNow } from '../hooks/useNow';
import { useHub } from '../state/store';

/**
 * Night / idle mode: fades to black with a faint drifting clock.
 * Any tap or key wakes it. It never triggers while an embedded app is on screen
 * (you may be watching a film) or while the bot drawer or settings are open.
 */
export function IdleDimmer() {
  const { dimmed, setDimmed, settings, view, assistant, settingsOpen } = useHub();
  const now = useNow(dimmed ? 1000 : 60_000);
  const canIdle = !dimmed && !isEmbeddedApp(view) && !assistant.open && !settingsOpen;
  useIdle(settings.idleSeconds, canIdle, () => setDimmed(true));

  const { time, suffix } = formatClock(now, settings.clock24h);

  return (
    <div
      role="button"
      aria-label="Wake the display"
      aria-hidden={!dimmed}
      tabIndex={-1}
      onPointerDown={(e) => {
        e.preventDefault();
        setDimmed(false);
      }}
      className={`absolute inset-0 z-50 grid place-items-center bg-black transition-opacity ease-in-out ${
        dimmed ? 'opacity-100 duration-[1400ms]' : 'pointer-events-none opacity-0 duration-500'
      }`}
    >
      {dimmed && (
        <div className="text-center [animation:idle-drift_240s_ease-in-out_infinite]">
          <div className="text-[220px] font-extralight leading-none tracking-[-0.04em] text-[#2b3a47] tabular-nums">
            {time}
            {suffix && <span className="ml-4 text-[44px] tracking-normal">{suffix}</span>}
          </div>
          <div className="mt-6 font-mono text-[20px] uppercase tracking-[0.3em] text-[#22303b]">
            {now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>
          <div className="mt-16 font-mono text-[15px] uppercase tracking-[0.3em] text-[#1a252e]">Tap to wake</div>
        </div>
      )}
    </div>
  );
}
