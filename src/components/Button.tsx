import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';

const SHAPE = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3 text-center font-bold transition-colors';

const LOOKS = {
  /** Main action on daily and archive cases */
  finch: 'bg-finch-fill text-white hover:bg-finch-fill-hover',
  /** Main action in Story Mode */
  story: 'bg-story-fill text-amber-950 hover:bg-story-fill-hover',
  quiet: 'border border-edge-quiet bg-card text-ink hover:border-ink-soft',
};

type Look = keyof typeof LOOKS;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  look?: Look;
}

export function Button({ look = 'finch', className = '', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`${SHAPE} disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600 dark:disabled:bg-gray-700 dark:disabled:text-gray-300 ${LOOKS[look]} ${className}`}
      {...props}
    />
  );
}

/** A link that looks like a button. */
export function ButtonLink({ to, look = 'finch', className = '', children }: { to: string; look?: Look; className?: string; children: ReactNode }) {
  return (
    <Link to={to} className={`${SHAPE} ${LOOKS[look]} ${className}`}>
      {children}
    </Link>
  );
}

/** One choice in a group of filters or views. */
export function ToggleButton({ isOn, onClick, children }: { isOn: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={isOn}
      onClick={onClick}
      className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
        isOn ? 'border-finch-fill bg-finch-fill text-white' : 'border-edge-quiet text-ink hover:border-finch'
      }`}
    >
      {children}
    </button>
  );
}
