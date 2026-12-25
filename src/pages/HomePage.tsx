import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { StoryHero } from '../components/StoryHero';
import { PracticeCase } from '../components/PracticeCase';
import { chapters } from '../data/chapters';
import { useChapterProgress } from '../hooks/useChapterProgress';
import { useNow } from '../hooks/useNow';
import {
  ArrowRight,
  BadgeCheck,
  Bird,
  CalendarDays,
  ChevronDown,
  Crown,
  Egg,
  Footprints,
  Search,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { formatDuration, getTimeUntilMidnight, getTodayDateString } from '../utils/dateUtils';
import {
  getArchiveSize,
  getCaseRecord,
  getDailyDetail,
  getHardCase,
  getLiveStreak,
  getQuickPlay,
  getTodayStatus,
  readSolvedDailyDates,
} from '../utils/playerStats';

/** Highest first; `min` is the number of solved cases that earns the rank. */
const RANKS = [
  { min: 20, title: 'Master Sleuth', icon: Crown, color: 'text-yellow-700 dark:text-yellow-400' },
  { min: 10, title: 'Chief Inspector', icon: ShieldCheck, color: 'text-blue-700 dark:text-blue-400' },
  { min: 5, title: 'Inspector', icon: BadgeCheck, color: 'text-finch' },
  { min: 2, title: 'Private Eye', icon: Search, color: 'text-indigo-700 dark:text-indigo-400' },
  { min: 1, title: 'Gumshoe', icon: Footprints, color: 'text-green-700 dark:text-green-400' },
  { min: 0, title: 'New Recruit', icon: Egg, color: 'text-ink-soft' },
];

const FIRST_CASE = { title: chapters[0].puzzles[0].title, to: `/story/${chapters[0].id}/0` };

const formatDay = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

const formatNextCase = () => {
  const { hours, minutes } = getTimeUntilMidnight();
  if (hours === 0 && minutes === 0) return 'Next case in under a minute';
  return `Next case in ${hours > 0 ? `${hours}h ` : ''}${minutes}m`;
};

export default function HomePage() {
  useNow();
  const { storySummary } = useChapterProgress();

  const today = getTodayDateString();
  const todayStatus = getTodayStatus(today);
  const solvedDates = readSolvedDailyDates(today);
  const { solved: completedCount, released: totalReleased, allSolved } = getCaseRecord(today, solvedDates, {
    solved: storySummary.puzzlesSolved,
    playable: storySummary.playablePuzzles,
  });
  const streak = getLiveStreak(today);
  const quickPlay = getQuickPlay(today, solvedDates);
  const hardCase = getHardCase(today, solvedDates);

  const isNewPlayer = completedCount === 0;
  const rankIndex = RANKS.findIndex((r) => completedCount >= r.min);
  const rank = RANKS[rankIndex];
  const nextRank = RANKS[rankIndex - 1];
  const RankIcon = rank.icon;

  return (
    <Layout maxWidth="4xl" hero={<StoryHero showPracticeLink={isNewPlayer} />}>
      <div className="relative z-10">
        {/* Today's case */}
        <div>
          <Link to="/daily">
            <div className="bg-gradient-to-r from-orange-700 to-red-700 rounded-2xl p-6 border-2 border-orange-400/50 hover:border-orange-300 transition-all shadow-lg relative overflow-hidden group">
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-4 min-w-0">
                  <CalendarDays aria-hidden="true" className="h-12 w-12 shrink-0 text-orange-50" />
                  <div className="min-w-0">
                    <h2 className="text-2xl font-bold text-white mb-1">Daily Case</h2>
                    <div className="text-orange-50">
                      <span className="block font-semibold">
                        {formatDay(today)}: <span className="inline-block">{getDailyDetail(today)}</span>
                      </span>
                      {todayStatus.state === 'new' && 'Solve it with Detective Marlowe Finch'}
                      {todayStatus.state === 'started' && 'Pick up where you left off'}
                      {todayStatus.state === 'revealed' && (
                        <>
                          <span className="block">You've seen the answer to this one</span>
                          <span className="block text-sm mt-0.5">{formatNextCase()}</span>
                        </>
                      )}
                      {todayStatus.state === 'solved' && (
                        <>
                          <span className="block">
                            {todayStatus.seconds > 0 ? `Solved in ${formatDuration(todayStatus.seconds)}` : 'Solved'}
                          </span>
                          <span className="block text-sm mt-0.5">{formatNextCase()}</span>
                          <span className="block text-sm mt-0.5">View or share your result</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <ArrowRight aria-hidden="true" className="h-7 w-7 shrink-0 text-white group-hover:translate-x-1 transition-transform motion-reduce:transition-none" />
              </div>
            </div>
          </Link>
        </div>

        {/* More cases to play */}
        <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
          <Link
            to={quickPlay.to}
            className="group flex min-h-14 items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-4 text-center font-bold text-white transition-all hover:from-purple-700 hover:to-indigo-700"
          >
            <Search aria-hidden="true" className="h-6 w-6 shrink-0 transition-transform group-hover:scale-110 motion-reduce:transition-none" />
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {quickPlay.label}: {quickPlay.title}
              <span className="block text-sm font-normal text-purple-50">{quickPlay.detail}</span>
            </span>
          </Link>
          <Link
            to="/puzzles"
            className="flex min-h-14 flex-col items-center justify-center rounded-2xl text-center border border-purple-600 bg-white px-8 py-4 font-bold text-purple-700 transition-all hover:bg-purple-50 dark:border-white/10 dark:bg-gray-700/50 dark:text-white dark:hover:bg-gray-600/50"
          >
            Case Archive
            <span className="text-sm font-normal text-ink-soft">
              {getArchiveSize(today)} cases, easy to ludicrous
            </span>
          </Link>
        </div>
        {hardCase && hardCase.to !== quickPlay.to && (
          <p className="mt-5 text-center text-ink-soft">
            Want a tougher case?{' '}
            <Link
              to={hardCase.to}
              className="relative inline-block font-semibold after:absolute after:-inset-y-2.5 after:inset-x-0 after:content-[''] text-finch underline underline-offset-4 hover:text-purple-900 dark:hover:text-white"
            >
              {hardCase.title}
            </Link>{' '}
            <span className="inline-block">({hardCase.detail})</span>
          </p>
        )}

        {/* Player's record, once there is one */}
        {!isNewPlayer && (
          <section
            aria-label="Your record"
            className="mt-10 flex flex-col gap-4 rounded-2xl border border-edge bg-card p-[min(1.25rem,6vw)] sm:flex-row sm:items-center sm:gap-6"
          >
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-purple-100 dark:bg-gray-900/50">
                <RankIcon aria-hidden="true" className={`h-7 w-7 ${rank.color}`} />
              </div>
              <div className="min-w-0 flex-1 basis-40">
                <h2 className={`text-2xl font-black leading-tight ${rank.color}`}>
                  <span className="sr-only">Current rank: </span>
                  {rank.title}
                </h2>
                <p className="mt-0.5 text-ink-soft">
                  You've solved <span className="font-bold text-ink">{completedCount}</span> of {totalReleased} cases.
                  {allSolved
                    ? ` That's every case in the cabinet. Legend.`
                    : nextRank && ` Solve ${nextRank.min - completedCount} more to make ${nextRank.title}.`}
                </p>
              </div>
            </div>
            <p className="flex shrink-0 items-center gap-2 border-t border-slate-200 pt-4 text-ink-soft sm:border-l sm:border-t-0 sm:py-2 sm:pl-6 dark:border-white/10">
              <Zap aria-hidden="true" className="h-5 w-5 text-orange-700 dark:text-orange-400" />
              Daily streak
              <span className="font-bold tabular-nums text-ink">
                {streak} {streak === 1 ? 'day' : 'days'}
              </span>
            </p>
          </section>
        )}

        {/* How to play: open for newcomers, tucked away afterwards */}
        {isNewPlayer ? (
          <section
            id="practice"
            aria-labelledby="practice-heading"
            className="mt-16 scroll-mt-6 rounded-2xl border border-edge bg-card p-[min(1.25rem,6vw)] sm:p-8"
          >
            <h2 id="practice-heading" className="mb-4 text-[min(1.875rem,17vw)] font-black leading-tight tracking-tight text-ink">
              Crack a practice case
            </h2>
            <PracticeCase nextCase={{ ...FIRST_CASE, label: 'Play your first case' }} />
          </section>
        ) : (
          <details className="group/help mt-10 rounded-2xl border border-edge bg-card">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between rounded-2xl px-5 font-bold text-finch [&::-webkit-details-marker]:hidden">
              How to play
              <ChevronDown aria-hidden="true" className="h-5 w-5 transition-transform group-open/help:rotate-180 motion-reduce:transition-none" />
            </summary>
            <div className="group-open/help:animate-fadeIn px-[min(1.25rem,6vw)] pb-6 pt-2 sm:px-8 sm:pb-8">
              <PracticeCase nextCase={quickPlay} />
            </div>
          </details>
        )}

        {/* Detective Marlowe Finch Character Card */}
        <div className="mt-6 bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-purple-900/50 dark:to-indigo-900/50 dark:backdrop-blur-sm rounded-xl p-6 sm:p-8 border border-purple-300 dark:border-purple-500/30">
          <div className="flex flex-col items-start gap-4 sm:flex-row">
            <Bird aria-hidden="true" className="h-14 w-14 shrink-0 fill-current text-purple-950 dark:text-purple-300" />
            <div>
              <h2 className="text-2xl font-bold text-purple-800 dark:text-purple-300 mb-2">Meet Detective Marlowe Finch</h2>
              <p className="max-w-[68ch] text-purple-950 dark:text-gray-300 leading-relaxed">
                Your detective for the Daily Case and the Case Archive. Former mathematician turned detective who solves cases through "controlled chaos."
                Drinks chamomile tea obsessively, names all office supplies, and maintains an elaborate
                conspiracy board of yarn for every case. His pet raven, Evidence, judges your deduction skills.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}