import { useId, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

const TONES = {
  /** Solid, so the grid's row names can cover squares scrolled under them */
  grid: { box: 'bg-white dark:bg-gray-800 border-edge', icon: 'text-finch' },
  clue: { box: 'bg-clue-soft border-edge-quiet', icon: 'text-clue' },
  place: { box: 'bg-place-soft border-edge-quiet', icon: 'text-place' },
  hint: { box: 'bg-hint-soft border-edge-quiet', icon: 'text-hint' },
  finch: { box: 'bg-finch-soft border-edge', icon: 'text-finch' },
  story: { box: 'bg-story-soft border-edge-story', icon: 'text-story' },
};

interface PanelProps {
  title: string;
  icon: LucideIcon;
  tone: keyof typeof TONES;
  /** Sits at the end of the heading row */
  action?: ReactNode;
  children: ReactNode;
}

/** A titled section of a case. */
export function Panel({ title, icon: Icon, tone, action, children }: PanelProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={`mb-6 rounded-2xl border p-[min(1.25rem,5vw)] md:mb-8 md:p-6 ${TONES[tone].box}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 id={headingId} className="flex min-w-0 items-center gap-3 text-xl font-bold text-ink md:text-2xl">
          <Icon aria-hidden="true" className={`h-6 w-6 shrink-0 ${TONES[tone].icon}`} />
          <span className="min-w-0 hyphens-auto [overflow-wrap:anywhere]">{title}</span>
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}
