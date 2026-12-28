import { getBot } from '../config/bots';
import { useHub } from '../state/store';
import { SparkIcon } from './Icons';

/** Static mini waveform that hints at the drawer behind the bar. */
function MiniWave() {
  const bars = [10, 18, 28, 16, 34, 22, 12, 26, 14];
  return (
    <span className="flex h-10 items-center gap-[5px]" aria-hidden="true">
      {bars.map((h, i) => (
        <span key={i} className="w-[3px] rounded-full bg-[var(--status)] opacity-80" style={{ height: h }} />
      ))}
    </span>
  );
}

/**
 * The glowing "Ask Grok Bot" trigger. Tapping it opens the drawer; the smaller
 * button next to it simulates the wake word ("Hey Jarvis") until a real
 * wake-word engine is connected.
 */
export function GrokBar({ compact = false }: { compact?: boolean }) {
  const { settings, openAssistant, status } = useHub();
  const bot = getBot(settings.activeBotId);
  const height = compact ? 72 : 88;
  const hint = status === 'muted' ? 'Mic muted. Tap to type' : `${bot.name} is ready`;

  return (
    <div className="flex min-w-0 flex-1 items-center gap-4">
      <button
        type="button"
        onClick={() => openAssistant('tap')}
        className="glow tap flex min-w-0 flex-1 items-center gap-5 rounded-full bg-[color-mix(in_srgb,var(--status)_7%,var(--color-graphite))] pl-7 pr-6 text-left"
        style={{ height }}
      >
        <SparkIcon size={compact ? 28 : 32} className="text-status shrink-0" />
        <span className={`shrink-0 font-medium tracking-tight text-snow ${compact ? 'text-[24px]' : 'text-[28px]'}`}>
          Ask Grok Bot
        </span>
        <span className="text-status min-w-0 flex-1 truncate font-mono text-[16px] uppercase tracking-[0.18em]">
          {hint}
        </span>
        <MiniWave />
        {!compact && (
          <kbd className="ml-2 rounded-lg border border-line bg-ink/70 px-3 py-1.5 font-mono text-[14px] tracking-[0.14em] text-fog">
            SPACE
          </kbd>
        )}
      </button>
      <button
        type="button"
        onClick={() => openAssistant('wake')}
        title="Simulate the wake word"
        className="tap flex shrink-0 flex-col items-start justify-center rounded-full border border-line bg-graphite/80 px-7 hover:border-dim"
        style={{ height }}
      >
        <span className="font-mono text-[12px] uppercase tracking-[0.2em] text-dim">Simulate wake word</span>
        <span className={`font-medium text-snow ${compact ? 'text-[19px]' : 'text-[21px]'}`}>“Hey {bot.name}”</span>
      </button>
    </div>
  );
}
