import { BookOpen, Check, Hourglass, Lock, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BackLink } from '../components/BackLink';
import { Layout } from '../components/Layout';
import { StoryArt } from '../components/StoryArt';
import { chapters, isWritten } from '../data/chapters';
import { getSolvedIds, useChapterProgress } from '../hooks/useChapterProgress';
import type { Chapter, ChapterProgress } from '../types/chapterTypes';

const chapterRange = (from: number, to: number) =>
  from === to ? `Chapter ${from} is` : `Chapters ${from} to ${to} are`;

/** Says which chapters can be played. Chapters are written in order. */
const AVAILABILITY = (() => {
  const ready = chapters.filter(isWritten).length;
  if (ready === chapters.length) return `All ${ready} chapters are ready to play.`;
  return `${chapterRange(1, ready)} ready to play. ${chapterRange(ready + 1, chapters.length)} still in the works.`;
})();

/** A chapter the player has reached, with its artwork and what to do next. */
function OpenChapter({ chapter, progress }: { chapter: Chapter; progress?: ChapterProgress }) {
  const solved = getSolvedIds(progress).length;
  const finished = progress?.completedPuzzleIds.length ?? 0;
  const total = chapter.puzzles.length;
  const written = isWritten(chapter);
  const isComplete = written && finished >= total;
  const action = isComplete ? 'Review' : finished > 0 ? 'Continue' : 'Start';

  return (
    <div
      className={`relative flex flex-col gap-4 rounded-2xl border border-edge-story bg-card p-[min(1.5rem,6vw)] shadow-lg sm:flex-row sm:items-center sm:gap-6 ${
        written ? 'transition-colors hover:border-story' : ''
      }`}
    >
      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-card-quiet sm:h-28 sm:w-28">
        <StoryArt
          art={chapter.id}
          shape="square"
          sizes="(min-width: 40em) 7rem, 6rem"
          lazy
          fallback={<BookOpen aria-hidden="true" className="h-10 w-10 text-story" />}
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="min-w-0 text-2xl font-bold text-ink">
            Chapter {chapter.chapterNumber}: {chapter.title}
          </h2>
          {isComplete && (
            <span className="inline-flex items-center gap-1 rounded-full bg-done-soft px-2.5 py-0.5 text-sm font-semibold text-done">
              <Check aria-hidden="true" className="h-4 w-4" />
              Complete
            </span>
          )}
        </div>
        <p className="text-ink-soft">{chapter.subtitle}</p>
        <p className="mt-2 max-w-[68ch] text-ink-soft">{chapter.description}</p>
        {written ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <span className="text-ink-soft">
              {solved} of {total} cases solved
            </span>
            {/* The link's ::after covers the card, so the whole card is clickable */}
            <Link
              to={`/story/${chapter.id}`}
              className={`inline-flex min-h-11 items-center rounded-xl font-bold after:absolute after:inset-0 after:rounded-2xl after:content-[''] ${
                isComplete
                  ? 'text-story underline underline-offset-4'
                  : 'bg-amber-400 px-5 py-2 text-amber-950 transition-colors hover:bg-amber-300'
              }`}
            >
              {action} Chapter {chapter.chapterNumber}
            </Link>
          </div>
        ) : (
          <p className="mt-4 flex items-center gap-2 font-semibold text-story">
            <Hourglass aria-hidden="true" className="h-5 w-5 shrink-0" />
            Coming soon
          </p>
        )}
      </div>
    </div>
  );
}

/** A chapter the player can't open yet, and why. */
function ClosedChapter({ chapter }: { chapter: Chapter }) {
  const written = isWritten(chapter);
  const Icon = written ? Lock : Hourglass;

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-edge-quiet bg-card-quiet p-[min(1.25rem,6vw)]">
      <Icon aria-hidden="true" className="h-7 w-7 shrink-0 text-ink-soft" />
      <div className="min-w-0">
        <h2 className="text-xl font-bold text-ink">
          Chapter {chapter.chapterNumber}: {chapter.title}
        </h2>
        <p className="text-ink-soft">
          {chapter.subtitle}. {written ? `Finish Chapter ${chapter.chapterNumber - 1} to unlock it.` : 'Coming soon.'}
        </p>
      </div>
    </div>
  );
}

export default function StoryModePage() {
  const { getChapterProgress, isChapterUnlocked } = useChapterProgress();

  return (
    <Layout maxWidth="4xl" title="Story Mode">
      <div className="relative z-10">
        <BackLink to="/" tone="story" className="mb-6">
          Back to Home
        </BackLink>

        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="mx-auto flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-amber-500/40 bg-card-quiet shadow-xl sm:mx-0 sm:h-40 sm:w-40">
            <StoryArt
              art="rook"
              shape="square"
              sizes="(min-width: 40em) 10rem, 8rem"
              alt="Detective Rook Pemberton"
              fallback={<UserRound aria-hidden="true" className="h-14 w-14 text-story" />}
            />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-4xl font-bold text-ink md:text-5xl">Story Mode</h1>
            <p className="mt-1 text-lg font-semibold text-story">Starring Detective Rook Pemberton</p>
            <p className="mt-3 max-w-[60ch] text-lg text-ink-soft [text-wrap:pretty]">
              Murder on the Utopia: follow Rook aboard a luxury liner as he unravels a conspiracy. {AVAILABILITY}
            </p>
          </div>
        </div>

        <ol className="grid gap-4 md:gap-6">
          {chapters.map((chapter, index) => (
            <li key={chapter.id} className="animate-rise" style={{ animationDelay: `${index * 80}ms` }}>
              {isChapterUnlocked(chapter.id) ? (
                <OpenChapter chapter={chapter} progress={getChapterProgress(chapter.id)} />
              ) : (
                <ClosedChapter chapter={chapter} />
              )}
            </li>
          ))}
        </ol>
      </div>
    </Layout>
  );
}
