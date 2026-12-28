import { BOTS } from '../config/bots';
import { useHub } from '../state/store';

/** Quick-tap selector for the active bot. */
export function BotChips() {
  const { settings, updateSettings } = useHub();
  return (
    <div className="flex items-center justify-center gap-4" role="radiogroup" aria-label="Active bot">
      {BOTS.map((bot) => {
        const active = bot.id === settings.activeBotId;
        return (
          <button
            key={bot.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => updateSettings({ activeBotId: bot.id })}
            className={`tap flex h-[84px] w-[224px] items-center gap-4 rounded-[22px] border pl-4 pr-5 text-left ${
              active ? 'glow-soft bg-cyan/[0.07]' : 'border-line bg-graphite/70 hover:border-dim'
            }`}
          >
            <span
              className={`grid h-[52px] w-[52px] shrink-0 place-items-center rounded-2xl border font-mono text-[22px] font-semibold ${
                active ? 'border-cyan/60 bg-cyan/15 text-cyan' : 'border-line bg-ink/60 text-fog'
              }`}
            >
              {bot.name[0]}
            </span>
            <span className="min-w-0">
              <span className={`block text-[24px] font-medium leading-tight ${active ? 'text-snow' : 'text-fog'}`}>
                {bot.name}
              </span>
              <span className={`block font-mono text-[13px] uppercase tracking-[0.16em] ${active ? 'text-cyan' : 'text-dim'}`}>
                {active ? 'Active' : bot.role}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
