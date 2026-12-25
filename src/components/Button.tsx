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
