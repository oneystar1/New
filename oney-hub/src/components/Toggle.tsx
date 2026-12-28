interface ToggleProps {
  checked: boolean;
  onChange(checked: boolean): void;
  label: string;
}

/** Large touch switch. */
export function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`tap relative h-[44px] w-[84px] shrink-0 rounded-full border ${
        checked ? 'border-cyan/70 bg-cyan/20 shadow-[0_0_20px_-6px_var(--color-cyan)]' : 'border-line bg-ink'
      }`}
    >
      <span
        className={`absolute top-1/2 h-[32px] w-[32px] -translate-y-1/2 rounded-full transition-all duration-200 ${
          checked ? 'left-[46px] bg-cyan' : 'left-[5px] bg-dim'
        }`}
      />
    </button>
  );
}
