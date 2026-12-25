import { useRef, useState } from 'react';
import { Eraser, Grid3x3 } from 'lucide-react';
import type { GridCell, Location, Motive, Suspect, Weapon } from '../types/puzzle';
import { useScrollsRight } from '../hooks/useScrollsRight';
import { getIcon } from '../utils/iconMapping';
import { hasMarks, markName, nextMark } from '../utils/marks';
import { Mark } from './Mark';
import { Panel } from './Panel';

interface LogicGridProps {
  suspects: Suspect[];
  weapons: Weapon[];
  locations: Location[];
  motives?: Motive[];
  grid: Record<string, GridCell>;
  onChange: (grid: Record<string, GridCell>) => void;
  onClear: () => void;
  /** Keeps the marks readable but fixed, once the case is over */
  locked?: boolean;
}

export default function LogicGrid({ suspects, weapons, locations, motives = [], grid, onChange, onClear, locked = false }: LogicGridProps) {
  const groups = {
    Suspect: { items: suspects, color: 'text-suspect' },
    Weapon: { items: weapons, color: 'text-weapon' },
    Location: { items: locations, color: 'text-place' },
    Motive: { items: motives, color: 'text-motive' },
  };
  type Group = keyof typeof groups;
  const pairs: [Group, Group][] = [
    ['Suspect', 'Weapon'],
    ['Suspect', 'Location'],
    ['Weapon', 'Location'],
  ];
  if (motives.length > 0) pairs.push(['Suspect', 'Motive'], ['Weapon', 'Motive'], ['Location', 'Motive']);

  const [active, setActive] = useState(0);
  const [rowGroup, colGroup] = pairs[active] ?? pairs[0];
  const rows = groups[rowGroup];
  const cols = groups[colGroup];
  const boxRef = useRef<HTMLDivElement>(null);
  const { scrolls, hasMore } = useScrollsRight(boxRef, active);
  const canClear = !locked && hasMarks(grid);

  return (
    <Panel
      title="Logic grid"
      icon={Grid3x3}
      tone="grid"
      action={
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Clear every mark on all the grids?')) onClear();
          }}
          disabled={!canClear}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-edge-quiet px-3 font-semibold text-bad transition-colors hover:bg-bad-soft disabled:cursor-not-allowed disabled:text-ink-soft disabled:opacity-60 disabled:hover:bg-transparent"
        >
          <Eraser aria-hidden="true" className="h-5 w-5" />
          Clear grid
        </button>
      }
    >
      <div role="group" aria-label="Choose a grid" className="mb-4 flex flex-wrap gap-2">
        {pairs.map(([row, col], index) => (
          <button
            key={row + col}
            type="button"
            aria-pressed={index === active}
            onClick={() => setActive(index)}
            className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
              index === active
                ? 'border-finch-fill bg-finch-fill text-white'
                : 'border-edge-quiet text-ink hover:border-finch'
            }`}
          >
            {row} × {col}
          </button>
        ))}
      </div>

      <p className="mb-3 text-ink-soft">
        Tap a square once to rule it out, twice to confirm it, and again to clear it.
        {scrolls && ` Scroll sideways to see all ${cols.items.length} columns.`}
      </p>

      {/* Bigger cases scroll sideways here, with the row names staying in view */}
      <div className="relative -mx-1">
        <div ref={boxRef} className="relative scroll-pl-[calc(min(9rem,24vw)+1rem)] overflow-x-auto px-1 pb-1">
          <table className="w-full border-separate border-spacing-[4px]">
            <caption className="sr-only">
              {rowGroup} and {colGroup.toLowerCase()} marks
            </caption>
            <thead>
              <tr>
                <td className="sticky left-0 z-10 bg-white shadow-[0_0_0_4px_white] dark:bg-gray-800 dark:shadow-[0_0_0_4px_theme(colors.gray.800)]" />
                {cols.items.map((col) => {
                  const Icon = getIcon(col.icon);
                  return (
                    <th
                      key={col.name}
                      scope="col"
                      className={`w-[min(8rem,24vw)] min-w-[min(4.5rem,24vw)] hyphens-auto break-words pb-1 align-bottom text-xs font-bold leading-tight sm:text-sm ${cols.color}`}
                    >
                      <Icon aria-hidden="true" className="mx-auto mb-1 h-5 w-5" />
                      {col.name}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.items.map((row) => (
                <tr key={row.name}>
                  <th
                    scope="row"
                    className={`sticky left-0 z-10 w-[min(9rem,24vw)] min-w-[min(5rem,24vw)] hyphens-auto break-words bg-white pr-1 text-left shadow-[0_0_0_4px_white] text-xs font-bold leading-tight dark:bg-gray-800 dark:shadow-[0_0_0_4px_theme(colors.gray.800)] sm:text-sm ${rows.color}`}
                  >
                    {row.name}
                  </th>
                  {cols.items.map((col) => {
                    const cell = `${row.name}-${col.name}`;
                    const value = grid[cell] ?? 'empty';
                    return (
                      <td key={col.name} className="p-0">
                        <button
                          type="button"
                          disabled={locked}
                          onClick={() => onChange({ ...grid, [cell]: nextMark[value] })}
                          aria-label={`${row.name}, ${col.name}: ${markName[value]}`}
                          className="block h-12 w-full rounded-lg border border-slate-500 bg-white transition-colors enabled:hover:bg-purple-50 dark:border-gray-500 dark:bg-gray-900/70 dark:enabled:hover:bg-gray-700"
                        >
                          <Mark value={value} drawn={!locked} />
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {hasMore && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-20 w-10 bg-gradient-to-l from-white dark:from-gray-800" />
        )}
      </div>
    </Panel>
  );
}
