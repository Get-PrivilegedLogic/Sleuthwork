import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { CircleCheck, MessageSquareQuote, SearchCheck, Timer, Volume2, VolumeX } from 'lucide-react';
import { STORAGE_KEYS } from '../constants';
import { useCaseTimer, type CaseTimer } from '../hooks/useCaseTimer';
import type { Difficulty, GridCell, Puzzle } from '../types/puzzle';
import { formatDuration } from '../utils/dateUtils';
import { isSoundOn, playAnswerSound, setSoundOn } from '../utils/sounds';
import { readString, writeString } from '../utils/storage';
import { AnswerPanel, type Outcome } from './AnswerPanel';
import { CaseEvidence } from './EvidenceCards';
import { HintsPanel } from './HintsPanel';
import LogicGrid from './LogicGrid';
import { Panel } from './Panel';

const DIFFICULTY_COLOR: Record<Difficulty, string> = {
  easy: 'text-done',
  medium: 'text-hint',
  hard: 'text-bad',
  ludicrous: 'text-finch',
};

function TimerDisplay({ timer }: { timer: CaseTimer }) {
  const seconds = useSyncExternalStore(timer.subscribe, timer.getSeconds);
  return (
    <span className="inline-flex items-center gap-2 rounded-lg border border-edge-quiet bg-card px-3 py-1.5 font-bold tabular-nums text-ink">
      <Timer aria-hidden="true" className="h-5 w-5 text-ink-soft" />
      <span className="sr-only">Time: </span>
      {formatDuration(seconds)}
    </span>
  );
}

function SoundSwitch() {
  const [isOn, setIsOn] = useState(isSoundOn);
  const Icon = isOn ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      aria-label="Sounds"
      aria-pressed={isOn}
      title={isOn ? 'Turn sounds off' : 'Turn sounds on'}
      onClick={() => {
        setSoundOn(!isOn);
        setIsOn(!isOn);
      }}
      className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-edge-quiet bg-card text-ink transition-colors hover:border-ink-soft"
    >
      <Icon aria-hidden="true" className="h-5 w-5" />
    </button>
  );
}

interface CaseBoardProps {
  puzzle: Puzzle;
  /** Names this case's saved hints and time. Use it as the React key too, so each case starts fresh */
  caseKey: string;
  /** Best time so far, when the case has been solved before */
  bestTime?: number | null;
  grid: Record<string, GridCell>;
  onGridChange: (grid: Record<string, GridCell>) => void;
  tone?: 'finch' | 'story';
  /** Shown under the title, e.g. the date */
  details?: ReactNode;
  /** Shown between the title and the case itself */
  intro?: ReactNode;
  onSolved: (seconds: number) => void;
  /** Return false to keep the case open */
  onGiveUp?: () => boolean | void;
  afterSolved: ReactNode;
  afterRevealed: ReactNode;
}

/** Everything needed to work a case: the evidence, the grid and the answer. */
export function CaseBoard({
  puzzle,
  caseKey,
  bestTime = null,
  grid,
  onGridChange,
  tone = 'finch',
  details,
  intro,
  onSolved,
  onGiveUp,
  afterSolved,
  afterRevealed,
}: CaseBoardProps) {
  const timer = useCaseTimer(caseKey, bestTime ?? 0);
  const [outcome, setOutcome] = useState<Outcome>('open');
  const [isReplaying, setIsReplaying] = useState(false);
  const [hintsUnlocked, setHintsUnlocked] = useState(
    () => readString(STORAGE_KEYS.HINTS_UNLOCKED(caseKey)) === 'true'
  );
  // Easy story cases go without hints by design
  const hasHints = puzzle.hints.length > 0 && !(tone === 'story' && puzzle.difficulty === 'easy');

  const answer = (isRight: boolean) => {
    playAnswerSound(isRight);
    if (isRight) {
      timer.finish();
      setOutcome('solved');
      onSolved(timer.getSeconds());
    } else {
      setHintsUnlocked(true);
      writeString(STORAGE_KEYS.HINTS_UNLOCKED(caseKey), 'true');
    }
  };

  const giveUp = () => {
    if (onGiveUp?.() === false) return;
    timer.finish();
    setOutcome('revealed');
  };

  const clearGrid = () => {
    onGridChange({});
    // A solved case played again from an empty grid gets a fair new time
    if (bestTime !== null) {
      timer.restart();
      setIsReplaying(true);
    }
  };

  return (
    <>
      <header className="mb-6 md:mb-8">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h1 className="min-w-0 break-words text-3xl font-bold text-ink md:text-4xl">{puzzle.title}</h1>
          <div className="flex flex-wrap items-center gap-3">
            <span className={`rounded-lg border border-edge-quiet bg-card px-3 py-1.5 font-bold capitalize ${DIFFICULTY_COLOR[puzzle.difficulty]}`}>
              {puzzle.difficulty}
            </span>
            <TimerDisplay timer={timer} />
            <SoundSwitch />
          </div>
        </div>
        {details && <div className="mt-2 text-ink-soft">{details}</div>}
        {bestTime !== null && outcome === 'open' && (
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-lg text-ink">
            <p className="flex items-center gap-2">
              <CircleCheck aria-hidden="true" className="h-6 w-6 shrink-0 text-done" />
              <span>
                You've solved this case. Best time: <strong className="tabular-nums">{formatDuration(bestTime)}</strong>
              </span>
            </p>
            {!isReplaying && (
              <button type="button" onClick={clearGrid} className="min-h-11 font-semibold underline underline-offset-4 hover:no-underline">
                Play it again
              </button>
            )}
          </div>
        )}
        {intro}
        <p className="mt-4 max-w-[68ch] text-lg leading-relaxed text-ink">{puzzle.backstory}</p>
      </header>

      <CaseEvidence suspects={puzzle.suspects} weapons={puzzle.weapons} locations={puzzle.locations} />

      <Panel title="Clues and evidence" icon={SearchCheck} tone="clue">
        <ol className="max-w-[68ch] list-outside list-decimal space-y-2 pl-7 text-ink marker:font-bold marker:text-clue">
          {puzzle.clues.map((clue) => (
            <li key={clue} className="pl-1">
              {clue}
            </li>
          ))}
        </ol>
      </Panel>

      {puzzle.statements?.length > 0 && (
        <Panel title="Witness statements" icon={MessageSquareQuote} tone="place">
          <p className="mb-4 text-ink-soft">What each suspect said about that night.</p>
          <dl className="max-w-[68ch] space-y-4">
            {puzzle.statements.map(({ suspect, claim }) => (
              <div key={suspect + claim}>
                <dt className="font-bold text-ink">{suspect}</dt>
                <dd className="text-ink">“{claim}”</dd>
              </div>
            ))}
          </dl>
        </Panel>
      )}

      <LogicGrid
        suspects={puzzle.suspects}
        weapons={puzzle.weapons}
        locations={puzzle.locations}
        motives={puzzle.motives}
        grid={grid}
        onChange={onGridChange}
        onClear={clearGrid}
        locked={outcome !== 'open'}
      />

      <AnswerPanel
        puzzle={puzzle}
        outcome={outcome}
        tone={tone}
        onAnswer={answer}
        onGiveUp={giveUp}
        hasHints={hasHints}
        afterSolved={afterSolved}
        afterRevealed={afterRevealed}
      />

      {/* Below the answer, so unlocking them doesn't push the form away */}
      {hasHints && hintsUnlocked && outcome === 'open' && <HintsPanel hints={puzzle.hints} />}
    </>
  );
}
