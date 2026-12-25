import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { Panel } from './Panel';

const STEP =
  'min-h-11 rounded-lg border border-edge-quiet px-4 font-semibold text-ink transition-colors hover:border-hint aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:border-edge-quiet';

/** Hints one at a time, so the player takes only as many as they need. */
export function HintsPanel({ hints }: { hints: string[] }) {
  const [current, setCurrent] = useState(0);
  const isFirst = current === 0;
  const isLast = current === hints.length - 1;

  // aria-disabled rather than disabled, so a button keeps keyboard focus at the end of the list
  return (
    <Panel title="Hints" icon={Lightbulb} tone="hint">
      <p aria-live="polite" className="max-w-[68ch] text-lg text-ink">
        <span className="sr-only">
          Hint {current + 1} of {hints.length}:{' '}
        </span>
        {hints[current]}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => !isFirst && setCurrent(current - 1)} aria-disabled={isFirst} className={STEP}>
          Previous
        </button>
        <span aria-hidden="true" className="tabular-nums text-ink-soft">
          Hint {current + 1} of {hints.length}
        </span>
        <button type="button" onClick={() => !isLast && setCurrent(current + 1)} aria-disabled={isLast} className={STEP}>
          Next hint
        </button>
      </div>
    </Panel>
  );
}
