import { useNow } from '../hooks/useNow';
import { useHub } from '../state/store';

export function formatClock(now: Date, clock24h: boolean): { time: string; suffix: string } {
  const h = now.getHours();
  const m = String(now.getMinutes()).padStart(2, '0');
  if (clock24h) return { time: `${String(h).padStart(2, '0')}:${m}`, suffix: '' };
  return { time: `${h % 12 || 12}:${m}`, suffix: h < 12 ? 'AM' : 'PM' };
}

export function greetingFor(now: Date): string {
  const h = now.getHours();
  if (h >= 5 && h < 12) return 'Good morning';
  if (h >= 12 && h < 17) return 'Good afternoon';
  if (h >= 17 && h < 21) return 'Good evening';
  return 'Good night';
}

export function Clock() {
  const now = useNow(1000);
  const { settings } = useHub();
  const { time, suffix } = formatClock(now, settings.clock24h);

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-start">
        <time
          dateTime={now.toISOString()}
          className="text-[280px] font-extralight leading-[0.86] tracking-[-0.045em] text-snow tabular-nums [text-shadow:0_0_60px_rgb(56_232_255_/_0.14)]"
        >
          {time}
        </time>
        {suffix && <span className="label ml-5 mt-6 !text-[26px] !tracking-[0.12em] text-cyan">{suffix}</span>}
      </div>
      <p className="mt-9 text-[46px] font-light tracking-tight text-snow">
        {greetingFor(now)}, <span className="font-medium text-cyan">{settings.userName || 'friend'}</span>
      </p>
    </div>
  );
}
