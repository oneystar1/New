import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
  tone?: 'default' | 'danger';
  size?: number;
  children: ReactNode;
}

/** Square, touch-sized icon button (default 72px). */
export function IconButton({ label, active, tone = 'default', size = 72, className = '', children, ...rest }: Props) {
  const colour =
    tone === 'danger'
      ? 'border-danger/70 text-danger bg-danger/10 shadow-[0_0_24px_-6px_var(--color-danger)]'
      : active
        ? 'border-cyan/70 text-cyan bg-cyan/10 shadow-[0_0_24px_-6px_var(--color-cyan)]'
        : 'border-line text-fog bg-graphite/70 hover:text-snow hover:border-dim';
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`tap grid shrink-0 place-items-center rounded-2xl border ${colour} ${className}`}
      style={{ width: size, height: size }}
      {...rest}
    >
      {children}
    </button>
  );
}
