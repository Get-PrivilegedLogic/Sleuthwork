import { useEffect, useRef, useState } from 'react';
import { Check, CircleCheck, Eye, Flame, Share2, Timer } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AnswerList } from '../components/AnswerList';
import { BackLink } from '../components/BackLink';
import { Button, ButtonLink } from '../components/Button';
import { CaseBoard } from '../components/CaseBoard';
import { CaseMessage } from '../components/CaseMessage';
import { Layout } from '../components/Layout';
import { LAUNCH_EPOCH } from '../constants';
import { useDailyPuzzle } from '../hooks/useDailyPuzzle';
import { addDays, formatDateString, formatDuration, getTimeUntilMidnight } from '../utils/dateUtils';
import { copyToClipboard, formatShareText } from '../utils/shareUtils';

type Daily = ReturnType<typeof useDailyPuzzle>;

function NextCaseCountdown() {
  const [left, setLeft] = useState(getTimeUntilMidnight);
  useEffect(() => {
    const interval = setInterval(() => setLeft(getTimeUntilMidnight()), 1000);
    return () => clearInterval(interval);
  }, []);
  const twoDigits = (value: number) => String(value).padStart(2, '0');
  return (
    <p className="mt-6 text-lg text-ink-soft">
      Next case in{' '}
      <span className="font-bold tabular-nums text-ink">
        {twoDigits(left.hours)}:{twoDigits(left.minutes)}:{twoDigits(left.seconds)}
      </span>
    </p>
  );
}

/** What's left of a daily case once it's solved, or its answer has been shown. */
function DailyResult({ daily, isFresh }: { daily: Daily; isFresh: boolean }) {
  const { puzzle, currentDate, isCompleted, timeElapsed, streak, isHistorical } = daily;
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [showAnswer, setShowAnswer] = useState(!isCompleted);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The case was just on screen, so take the player to its result
  useEffect(() => {
    if (isFresh) {
      headingRef.current?.focus();
      window.scrollTo(0, 0);
    }
  }, [isFresh]);

  useEffect(() => {
    if (shareState === 'idle') return;
    const timeout = setTimeout(() => setShareState('idle'), 3000);
    return () => clearTimeout(timeout);
  }, [shareState]);

  const share = async () => {
    const copied = await copyToClipboard(formatShareText(currentDate, timeElapsed, streak));
    setShareState(copied ? 'copied' : 'failed');
  };

  const Icon = isCompleted ? CircleCheck : Eye;
  return (
    <Layout maxWidth="4xl" title="Daily Case">
      <BackLink to="/" className="mb-6">
        Back to Home
      </BackLink>
      <section
        className={`rounded-2xl border p-[min(2rem,6vw)] text-center ${isCompleted ? 'border-done bg-done-soft' : 'border-edge-quiet bg-card'}`}
      >
        <Icon aria-hidden="true" className={`mx-auto mb-3 h-14 w-14 ${isCompleted ? 'text-done' : 'text-ink-soft'}`} />
        <h1 ref={headingRef} tabIndex={-1} className="text-4xl font-bold text-ink outline-none">
          {isCompleted ? 'Daily Case solved' : 'Case closed'}
        </h1>
        <p className="mt-2 text-lg text-ink-soft">
          {puzzle.title}, {formatDateString(currentDate)}
        </p>

        {isCompleted ? (
          <dl className="mt-6 flex flex-wrap justify-center gap-x-12 gap-y-4">
            <div>
              <dt className="flex items-center justify-center gap-2 text-ink-soft">
                <Timer aria-hidden="true" className="h-5 w-5" />
                Your time
              </dt>
              <dd className="text-3xl font-bold tabular-nums text-ink">{formatDuration(timeElapsed)}</dd>
            </div>
            <div>
              <dt className="flex items-center justify-center gap-2 text-ink-soft">
                <Flame aria-hidden="true" className="h-5 w-5" />
                Daily streak
              </dt>
              <dd className="text-3xl font-bold tabular-nums text-ink">
                {streak} {streak === 1 ? 'day' : 'days'}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-4 text-lg text-ink">You gave up on this one, so it doesn't count as solved.</p>
        )}

        {showAnswer && (
          <div className="mx-auto mt-6 w-fit max-w-full rounded-xl bg-card p-5 text-left">
            <AnswerList solution={puzzle.solution} />
          </div>
        )}

        {!isHistorical && <NextCaseCountdown />}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {isCompleted && (
            <>
              <Button onClick={share}>
                {shareState === 'copied' ? <Check aria-hidden="true" className="h-5 w-5" /> : <Share2 aria-hidden="true" className="h-5 w-5" />}
                Copy result
              </Button>
              <Button look="quiet" aria-expanded={showAnswer} onClick={() => setShowAnswer(!showAnswer)}>
                {showAnswer ? 'Hide the answer' : 'Show the answer'}
              </Button>
            </>
          )}
          <ButtonLink to="/puzzles" look={isCompleted ? 'quiet' : 'finch'}>
            Case Archive
          </ButtonLink>
        </div>
        <p role="status" className="mt-3 min-h-6 font-semibold text-ink">
          {shareState === 'copied' && 'Copied. Paste it anywhere to share.'}
          {shareState === 'failed' && "Your browser wouldn't let us copy it."}
        </p>
      </section>
    </Layout>
  );
}

function DailyCase({ date }: { date?: string }) {
  const daily = useDailyPuzzle(date);
  const { puzzle, currentDate, isCompleted, isRevealed, isHistorical, gridState, streak, endsStreak, unfinishedDate, updateGridState, markComplete, giveUp } = daily;
  const [wasOver] = useState(isCompleted || isRevealed);

  if (isCompleted || isRevealed) return <DailyResult daily={daily} isFresh={!wasOver} />;

  return (
    <Layout maxWidth="6xl" title="Daily Case">
      <BackLink to="/" className="mb-6">
        Back to Home
      </BackLink>
      <CaseBoard
        puzzle={puzzle}
        caseKey={`daily-${currentDate}`}
        grid={gridState}
        onGridChange={updateGridState}
        details={
          <p className="flex flex-wrap gap-x-4 gap-y-1">
            <span>
              {isHistorical ? 'Past daily case' : 'Daily Case'}, {formatDateString(currentDate)}
            </span>
            {!isHistorical && streak > 0 && (
              <span className="inline-flex items-center gap-1.5 font-semibold text-weapon">
                <Flame aria-hidden="true" className="h-5 w-5" />
                {streak}-day streak
              </span>
            )}
          </p>
        }
        intro={
          unfinishedDate && (
            <p className="mt-4 rounded-xl border border-edge bg-finch-soft p-4 text-ink">
              You didn't finish yesterday's case. Your marks are saved.{' '}
              <Link
                to={`/daily/${unfinishedDate}`}
                className="inline-block py-2.5 font-semibold text-finch underline underline-offset-4 hover:no-underline"
              >
                Finish yesterday's case
              </Link>
            </p>
          )
        }
        onSolved={markComplete}
        onGiveUp={() => {
          if (isHistorical) return;
          const cost = endsStreak ? "it won't count as solved and your streak will end" : "it won't count as solved";
          if (!window.confirm(`Give up on today's case? You'll see the answer, but ${cost}.`)) return false;
          giveUp();
        }}
        afterSolved={null}
        afterRevealed={
          <>
            <p className="mb-5 text-lg text-ink">This one doesn't count as solved.</p>
            <ButtonLink to="/puzzles">More cases</ButtonLink>
          </>
        }
      />
    </Layout>
  );
}

/** Real dates come back unchanged; "2026-02-31" and "soon" don't. */
const isCaseDate = (date: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) return false;
  return addDays(date, 0) === date && date >= LAUNCH_EPOCH;
};

export default function DailyPuzzlePage() {
  const { date } = useParams<{ date: string }>();
  if (date && !isCaseDate(date)) {
    return (
      <CaseMessage title="Case not found" link={{ to: '/puzzles', label: 'Open the Case Archive' }}>
        There's no daily case for that date.
      </CaseMessage>
    );
  }
  return <DailyCase key={date ?? 'today'} date={date} />;
}
