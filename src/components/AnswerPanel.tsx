import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { CircleCheck, Eye, Gavel } from 'lucide-react';
import type { Puzzle } from '../types/puzzle';
import { AnswerList } from './AnswerList';
import { Button } from './Button';
import { Panel } from './Panel';

export type Outcome = 'open' | 'solved' | 'revealed';

interface AnswerPanelProps {
  puzzle: Puzzle;
  outcome: Outcome;
  tone: 'finch' | 'story';
  /** Called with whether the answer was right */
  onAnswer: (isRight: boolean) => void;
  onGiveUp: () => void;
  /** Whether a wrong answer unlocks hints */
  hasHints: boolean;
  /** What to say and where to go once it's solved, or after giving up */
  afterSolved: ReactNode;
  afterRevealed: ReactNode;
}

/** Where the player names the culprit, and hears whether they were right. */
export function AnswerPanel({ puzzle, outcome, tone, onAnswer, onGiveUp, hasHints, afterSolved, afterRevealed }: AnswerPanelProps) {
  const id = useId();
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [wrongTries, setWrongTries] = useState(0);
  const messageRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  // The form is gone once the case is over, so take the player to the result
  useEffect(() => {
    if (outcome !== 'open') resultRef.current?.focus();
  }, [outcome]);

  // The message appears under the button, which can be at the very bottom of the screen
  useEffect(() => {
    if (wrongTries > 0) messageRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [wrongTries]);

  const questions = [
    { key: 'suspect', label: 'Who is the culprit?', options: puzzle.suspects, answer: puzzle.solution.suspect },
    { key: 'weapon', label: 'What was the weapon?', options: puzzle.weapons, answer: puzzle.solution.weapon },
    { key: 'location', label: 'Where did it happen?', options: puzzle.locations, answer: puzzle.solution.location },
    ...(puzzle.motives?.length
      ? [{ key: 'motive', label: 'What was the motive?', options: puzzle.motives, answer: puzzle.solution.motive }]
      : []),
  ];
  const isReady = questions.every(({ key }) => picks[key]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!isReady) return;
    const isRight = questions.every(({ key, answer }) => picks[key] === answer);
    if (!isRight) setWrongTries((tries) => tries + 1);
    onAnswer(isRight);
  };

  if (outcome !== 'open') {
    const solved = outcome === 'solved';
    const Icon = solved ? CircleCheck : Eye;
    return (
      <section
        aria-labelledby={id}
        className={`mb-8 rounded-2xl border p-[min(1.5rem,5vw)] md:p-8 ${solved ? 'border-done bg-done-soft' : 'border-edge-quiet bg-card'}`}
      >
        <h2 id={id} ref={resultRef} tabIndex={-1} className="mb-4 flex items-center gap-3 text-3xl font-bold text-ink outline-none">
          <Icon aria-hidden="true" className={`h-8 w-8 shrink-0 ${solved ? 'text-done' : 'text-ink-soft'}`} />
          {solved ? 'Case solved' : 'The answer'}
        </h2>
        <AnswerList solution={puzzle.solution} />
        <div className="mt-6">{solved ? afterSolved : afterRevealed}</div>
      </section>
    );
  }

  return (
    <Panel title="Your answer" icon={Gavel} tone={tone}>
      <form onSubmit={submit}>
        <div className={`grid gap-4 ${questions.length === 4 ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'}`}>
          {questions.map(({ key, label, options }) => (
            <div key={key} className="min-w-0">
              <label htmlFor={`${id}-${key}`} className="mb-2 block font-semibold text-ink">
                {label}
              </label>
              <select
                id={`${id}-${key}`}
                value={picks[key] ?? ''}
                onChange={(event) => setPicks({ ...picks, [key]: event.target.value })}
                className="min-h-12 w-full rounded-lg border border-slate-500 bg-white px-3 py-2 text-ink dark:border-gray-400 dark:bg-gray-900"
              >
                <option value="">Choose one</option>
                {options.map(({ name }) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
        <Button type="submit" look={tone} disabled={!isReady} className="mt-5 w-full text-lg">
          Check answer
        </Button>
      </form>

      <div role="status" ref={messageRef} className="scroll-mb-4">
        {wrongTries > 0 && (
          <p key={wrongTries} className="mt-4 animate-fadeIn rounded-xl bg-bad-soft p-4 text-lg text-ink">
            <strong className="text-bad">Not quite.</strong>{' '}
            {hasHints ? 'Check your grid again, or use the hints below.' : 'No hints for this one, so check your grid again.'}
          </p>
        )}
      </div>
      {wrongTries > 0 ? (
        <button
          type="button"
          onClick={onGiveUp}
          className="mt-4 min-h-11 font-semibold text-ink underline underline-offset-4 hover:no-underline"
        >
          Give up and see the answer
        </button>
      ) : (
        hasHints && <p className="mt-3 text-ink-soft">A wrong answer unlocks hints.</p>
      )}
    </Panel>
  );
}
