import { useState } from 'react';
import { ChevronDown, CircleCheck, Eye, PencilLine } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { BackLink } from '../components/BackLink';
import { Button, ToggleButton } from '../components/Button';
import { Layout } from '../components/Layout';
import { puzzles as classicPuzzles } from '../data/puzzles';
import { useNow } from '../hooks/useNow';
import type { Puzzle } from '../types/puzzle';
import { formatDuration, getTodayDateString } from '../utils/dateUtils';
import { DIFFICULTIES, DIFFICULTY_COLOR } from '../utils/difficulty';
import {
  getArchivedDates,
  getClassicStatus,
  getDailyCase,
  getDailyStatus,
  readSolvedDailyDates,
  type CaseStatus,
} from '../utils/playerStats';

interface ArchiveCase {
  id: string;
  to: string;
  /** What tells it apart from others with the same title */
  label: string;
  isSolved: boolean;
  getStatus: () => CaseStatus;
  /** Daily cases are made on demand, so months that are closed cost nothing */
  getPuzzle: () => Puzzle;
}

interface ArchiveSection {
  id: string;
  title: string;
  cases: ArchiveCase[];
}

const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-US', options);

/** Classic cases first, then daily cases by month, newest first. */
const getSections = (today: string): ArchiveSection[] => {
  const solvedDates = readSolvedDailyDates(today);
  const classics: ArchiveCase[] = classicPuzzles.map((puzzle, index) => {
    const status = getClassicStatus(puzzle.id);
    return {
      id: puzzle.id,
      to: `/puzzle/${puzzle.id}`,
      label: `Classic ${index + 1}`,
      isSolved: status.state === 'solved',
      getStatus: () => status,
      getPuzzle: () => puzzle,
    };
  });

  const months = new Map<string, ArchiveSection>();
  for (const date of getArchivedDates(today)) {
    const id = date.slice(0, 7);
    if (!months.has(id)) months.set(id, { id, title: formatDate(date, { month: 'long', year: 'numeric' }), cases: [] });
    months.get(id)!.cases.push({
      id: date,
      to: date === today ? '/daily' : `/daily/${date}`,
      label: date === today ? `Today, ${formatDate(date, { month: 'long', day: 'numeric' })}` : formatDate(date, { month: 'long', day: 'numeric' }),
      isSolved: solvedDates.has(date),
      getStatus: () => getDailyStatus(date, solvedDates),
      getPuzzle: () => getDailyCase(date),
    });
  }
  return [{ id: 'classic', title: 'Classic cases', cases: classics }, ...months.values()];
};

/** Sections the player opened or closed, kept so that Back finds the page as it was. */
const openChoices = new Map<string, boolean>();

function StatusLine({ status }: { status: CaseStatus }) {
  if (status.state === 'solved') {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-done">
        <CircleCheck aria-hidden="true" className="h-5 w-5 shrink-0" />
        Solved{status.seconds > 0 && <span className="tabular-nums"> in {formatDuration(status.seconds)}</span>}
      </span>
    );
  }
  if (status.state === 'started') {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-finch">
        <PencilLine aria-hidden="true" className="h-5 w-5 shrink-0" />
        Started
      </span>
    );
  }
  if (status.state === 'revealed') {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-ink-soft">
        <Eye aria-hidden="true" className="h-5 w-5 shrink-0" />
        Answer shown
      </span>
    );
  }
  return null;
}

function CaseCard({ item }: { item: ArchiveCase }) {
  const puzzle = item.getPuzzle();
  return (
    <li className="relative flex min-w-0 flex-col rounded-xl border border-edge-quiet bg-card p-[min(1rem,5vw)] transition-colors [overflow-wrap:anywhere] focus-within:border-finch hover:border-finch">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span className="text-ink-soft">{item.label}</span>
        <StatusLine status={item.getStatus()} />
      </div>
      <h3 className="mt-1 text-lg font-bold leading-snug text-ink [text-wrap:balance]">
        {/* The link's ::after covers the card, so the whole card is clickable */}
        <Link to={item.to} className="after:absolute after:inset-0 after:rounded-xl after:content-['']">
          {puzzle.title}
          <span className="sr-only">, {item.label}</span>
        </Link>
      </h3>
      <p className="mt-1 text-ink-soft">
        <span className={`font-semibold capitalize ${DIFFICULTY_COLOR[puzzle.difficulty]}`}>{puzzle.difficulty}</span>,{' '}
        {puzzle.suspects.length} suspects, {puzzle.clues.length} clues
      </p>
      <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{puzzle.backstory}</p>
    </li>
  );
}

function Section({ section, isFiltered, openByDefault }: { section: ArchiveSection; isFiltered: boolean; openByDefault: boolean }) {
  const [choice, setChoice] = useState(() => openChoices.get(section.id));
  const isOpen = choice ?? openByDefault;
  const total = section.cases.length;
  const solved = section.cases.filter((item) => item.isSolved).length;

  return (
    <details open={isOpen} className="group rounded-2xl border border-edge bg-card-quiet">
      <summary
        onClick={(event) => {
          // React decides what's open, so that closed months aren't built
          event.preventDefault();
          openChoices.set(section.id, !isOpen);
          setChoice(!isOpen);
        }}
        className="flex min-h-14 cursor-pointer list-none flex-wrap items-center gap-x-3 rounded-2xl px-[min(1.25rem,5vw)] py-3 [&::-webkit-details-marker]:hidden"
      >
        <h2 className="min-w-0 flex-1 text-xl font-bold text-ink">{section.title}</h2>
        <span className="tabular-nums text-ink-soft">
          {isFiltered ? `${total} ${total === 1 ? 'case' : 'cases'}` : `${solved} of ${total} solved`}
        </span>
        <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-ink-soft transition-transform group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      {isOpen && (
        <ul className="grid grid-cols-1 gap-3 px-[min(1.25rem,5vw)] pb-5 pt-1 md:grid-cols-2 lg:grid-cols-3">
          {section.cases.map((item) => (
            <CaseCard key={item.id} item={item} />
          ))}
        </ul>
      )}
    </details>
  );
}

export default function PuzzleArchive() {
  useNow();
  // Filters live in the address, so Back and shared links keep them
  const [params, setParams] = useSearchParams();
  const difficulty = DIFFICULTIES.find((level) => level === params.get('difficulty'));
  const unsolvedOnly = params.get('unsolved') === '1';
  const isFiltered = !!difficulty || unsolvedOnly;

  const setFilter = (name: string, value?: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(name, value);
        else next.delete(name);
        return next;
      },
      { replace: true }
    );

  const sections = getSections(getTodayDateString())
    .map((section) => ({
      ...section,
      cases: section.cases.filter(
        (item) => !(unsolvedOnly && item.isSolved) && (!difficulty || item.getPuzzle().difficulty === difficulty)
      ),
    }))
    .filter((section) => section.cases.length > 0);
  const total = sections.reduce((sum, section) => sum + section.cases.length, 0);
  const newestMonth = sections.find((section) => section.id !== 'classic')?.id;

  return (
    <Layout maxWidth="5xl" title="Case Archive">
      <BackLink to="/" className="mb-6">
        Back to Home
      </BackLink>
      <h1 className="text-4xl font-bold text-ink md:text-5xl">Case Archive</h1>
      <p className="mt-2 text-lg text-ink-soft">All available mysteries for Detective Marlowe Finch</p>
      <p className="mt-2 text-ink-soft">
        Prefer one continuous story? Try{' '}
        <Link to="/story" className="font-semibold text-story underline underline-offset-4 hover:no-underline">
          Story Mode: Murder on the Utopia
        </Link>
        , starring Detective Rook Pemberton.
      </p>

      <div className="mb-4 mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div role="group" aria-label="Difficulty" className="flex flex-wrap gap-2">
          <ToggleButton isOn={!difficulty} onClick={() => setFilter('difficulty')}>
            All
          </ToggleButton>
          {DIFFICULTIES.map((level) => (
            <ToggleButton key={level} isOn={level === difficulty} onClick={() => setFilter('difficulty', level)}>
              <span className="capitalize">{level}</span>
            </ToggleButton>
          ))}
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 font-semibold text-ink">
          <input
            type="checkbox"
            checked={unsolvedOnly}
            onChange={(event) => setFilter('unsolved', event.target.checked ? '1' : undefined)}
            className="h-5 w-5 accent-purple-700 dark:accent-purple-400"
          />
          Unsolved only
        </label>
      </div>
      <p role="status" className="mb-4 text-ink-soft">
        {total === 0 ? 'No cases match.' : `${total} ${total === 1 ? 'case' : 'cases'}`}
      </p>

      {total === 0 ? (
        <Button look="quiet" onClick={() => setParams({}, { replace: true })}>
          Show all cases
        </Button>
      ) : (
        <div className="space-y-4">
          {sections.map((section) => (
            <Section
              key={section.id}
              section={section}
              isFiltered={isFiltered}
              openByDefault={section.id === newestMonth || (section.id === 'classic' && section.cases.some((item) => !item.isSolved))}
            />
          ))}
        </div>
      )}
    </Layout>
  );
}
