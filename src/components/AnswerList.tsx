import type { Puzzle } from '../types/puzzle';

/** The answer to a case, spelled out. */
export function AnswerList({ solution }: { solution: Puzzle['solution'] }) {
  const rows = [
    ['Suspect', solution.suspect, 'text-suspect'],
    ['Weapon', solution.weapon, 'text-weapon'],
    ['Location', solution.location, 'text-place'],
    ...(solution.motive ? [['Motive', solution.motive, 'text-motive']] : []),
  ];
  return (
    <dl className="space-y-2 text-lg">
      {rows.map(([label, value, color]) => (
        <div key={label} className="flex flex-wrap gap-x-3">
          <dt className={`min-w-24 font-bold ${color}`}>{label}</dt>
          <dd className="font-semibold text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
