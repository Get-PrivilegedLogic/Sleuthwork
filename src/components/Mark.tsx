import { Check, X } from 'lucide-react';
import type { GridCell } from '../types/puzzle';

/** A cross or tick on a logic grid. `drawn` animates it like a pen stroke. */
export function Mark({ value, drawn = false }: { value: GridCell; drawn?: boolean }) {
  if (value === 'empty') return null;
  const Icon = value === 'check' ? Check : X;
  return (
    <Icon
      aria-hidden="true"
      strokeWidth={3}
      className={`mx-auto h-6 w-6 max-w-full ${value === 'check' ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'} ${drawn ? (value === 'check' ? 'draw-check' : 'draw-cross') : ''}`}
    />
  );
}
