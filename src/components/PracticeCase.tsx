import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, X } from 'lucide-react';
import type { GridCell } from '../types/puzzle';

const SUSPECTS = ['Butler', 'Raven', 'Cook'] as const;
const ROOMS = ['Kitchen', 'Study', 'Attic'] as const;
type Suspect = (typeof SUSPECTS)[number];
type Room = (typeof ROOMS)[number];

const CULPRIT: Suspect = 'Cook';
const REBUTTALS: Partial<Record<Suspect, string>> = {
  Butler: 'Not the butler. The grid already puts them in the Kitchen.',
  Raven: 'Clue 2 clears the raven, who is now judging you.',
};

const key = (suspect: Suspect, room: Room) => `${suspect}-${room}`;

/** Marks that follow from clue 1, filled in to show how the grid works. */
const workedMark = (suspect: Suspect, room: Room): GridCell | null => {
  if (suspect !== 'Butler' && room !== 'Kitchen') return null;
  return suspect === 'Butler' && room === 'Kitchen' ? 'check' : 'cross';
};

/** Same order as the grid in real cases. */
const nextMark: Record<GridCell, GridCell> = { empty: 'cross', cross: 'check', check: 'empty' };
const markName: Record<GridCell, string> = { empty: 'not marked', cross: 'ruled out', check: 'confirmed' };

function Mark({ value, drawn = false }: { value: GridCell; drawn?: boolean }) {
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

interface PracticeCaseProps {
  /** Where to send the player once they've solved it */
  nextCase: { title: string; to: string; label: string };
}

/** A one-grid case that teaches marking and deduction by doing it. */
export function PracticeCase({ nextCase }: PracticeCaseProps) {
  const [marks, setMarks] = useState<Record<string, GridCell>>({});
  const [accused, setAccused] = useState<Suspect | null>(null);
  const solved = accused === CULPRIT;

  const markOf = (suspect: Suspect, room: Room): GridCell =>
    workedMark(suspect, room) ?? marks[key(suspect, room)] ?? 'empty';

  const tap = (suspect: Suspect, room: Room) =>
    setMarks((prev) => ({ ...prev, [key(suspect, room)]: nextMark[prev[key(suspect, room)] ?? 'empty'] }));

  const ravenInAttic = markOf('Raven', 'Attic');
  const prompt =
    ravenInAttic === 'cross'
      ? 'Now only one suspect could have been in the Attic. Name them.'
      : ravenInAttic === 'check'
        ? "That puts the raven in the Attic, but clue 2 says otherwise. Keep tapping until it's ruled out."
        : 'Your turn: use clue 2. Tap where the Raven row meets the Attic column. One tap rules it out, two taps confirm it.';

  return (
    <div className="grid gap-6 md:grid-cols-2 md:gap-10">
      <div>
        <p className="text-lg text-slate-800 dark:text-gray-100">
          Someone stole Finch's chamomile tea from the Attic. Each suspect was in a different room. Who was in the Attic?
        </p>
        <ol className="mt-4 list-inside list-decimal space-y-2 font-semibold text-ink marker:text-purple-700 dark:marker:text-purple-300">
          <li>The butler was in the Kitchen.</li>
          <li>The raven was not in the Attic.</li>
        </ol>
        <p className="mt-4 text-ink-soft">
          Clue 1 is already on the grid. The butler was in the Kitchen, so the butler wasn't anywhere else, and nobody else was
          there.
        </p>
      </div>

      {/* When enlarged text leaves the grid little room, room names turn on their side */}
      <div className="min-w-0 [container-type:inline-size]">
        <table className="w-full table-fixed border-separate border-spacing-[4px]">
          <caption className="sr-only">Practice grid of suspects and rooms</caption>
          <thead>
            <tr>
              <td className="w-[4.5rem] [@container_(max-width:14rem)]:w-[3.25rem]" />
              {ROOMS.map((room) => (
                <th key={room} scope="col" className="pb-1 text-sm font-bold text-blue-700 dark:text-blue-300">
                  <span className="[@container_(max-width:14rem)]:inline-block [@container_(max-width:14rem)]:leading-none [@container_(max-width:14rem)]:rotate-180 [@container_(max-width:14rem)]:[writing-mode:vertical-rl]">
                    {room}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SUSPECTS.map((suspect) => (
              <tr key={suspect}>
                <th scope="row" className="pr-[4px] text-left text-sm font-bold text-finch">
                  {suspect}
                </th>
                {ROOMS.map((room) => {
                  const value = markOf(suspect, room);
                  if (workedMark(suspect, room)) {
                    return (
                      <td key={room} className="h-14 rounded-lg bg-slate-100 dark:bg-gray-900/40">
                        <Mark value={value} />
                        <span className="sr-only">{markName[value]}</span>
                      </td>
                    );
                  }
                  const isNext = suspect === 'Raven' && room === 'Attic' && value !== 'cross' && !solved;
                  return (
                    <td key={room} className="h-14 p-0">
                      <button
                        type="button"
                        onClick={() => tap(suspect, room)}
                        aria-label={`${suspect}, ${room}: ${markName[value]}`}
                        className={`block h-14 w-full rounded-lg border-2 bg-white transition-colors hover:bg-purple-50 dark:bg-gray-900/70 dark:hover:bg-gray-700 ${
                          isNext ? 'border-purple-600 dark:border-purple-300' : 'border-slate-400 dark:border-gray-500'
                        }`}
                      >
                        <Mark value={value} drawn />
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        {!solved && (
          <p aria-live="polite" className="mt-3 text-slate-700 dark:text-gray-200">
            {prompt}
          </p>
        )}

        {!solved && (
          <div role="group" aria-label="Who took the tea?" className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(max(4.5rem,30%),1fr))] gap-2">
            <span aria-hidden="true" className="col-span-full font-bold text-ink">
              Who took the tea?
            </span>
            {SUSPECTS.map((suspect) => (
              <button
                key={suspect}
                type="button"
                onClick={() => setAccused(suspect)}
                className="min-h-11 rounded-xl border border-purple-600 bg-white px-2 font-bold text-purple-700 transition-colors hover:bg-purple-50 dark:border-purple-300/60 dark:bg-gray-900/70 dark:text-purple-200 dark:hover:bg-gray-700"
              >
                {suspect}
              </button>
            ))}
          </div>
        )}

        <div role="status">
          {accused && !solved && (
            <p key={accused} className="mt-3 animate-fadeIn font-semibold text-red-700 dark:text-red-300">{REBUTTALS[accused]}</p>
          )}
          {solved && (
            <p className="mt-4 animate-fadeIn text-slate-800 dark:text-gray-100">
              <strong className="block animate-verdict text-xl text-green-700 dark:text-green-400">It was the cook.</strong>
              Nobody else could have been in the Attic. Full cases work the same way, with a weapon to find and witnesses to hear
              out. Most unlock hints after a wrong accusation.
            </p>
          )}
        </div>
        {solved && (
          <Link
            to={nextCase.to}
            className="group mt-4 inline-flex min-h-[3.25rem] items-center gap-3 rounded-xl bg-purple-700 px-5 py-3 font-bold text-white transition-colors hover:bg-purple-800"
          >
            {nextCase.label}: {nextCase.title}
            <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0" />
          </Link>
        )}
      </div>
    </div>
  );
}
