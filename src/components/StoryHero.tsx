import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { STORAGE_KEYS } from '../constants';
import { useChapterProgress } from '../hooks/useChapterProgress';
import { readString, writeString } from '../utils/storage';

// index.html preloads these files, so change both together
const ART = '/images/story-mode/hero';
const wide = (type: string) => [1440, 1920, 2560].map((w) => `${ART}/rook-wide-${w}.${type} ${w}w`).join(', ');
const close = (type: string) => [640, 1170].map((w) => `${ART}/rook-close-${w}.${type} ${w}w`).join(', ');
const WIDE_SCREEN = '(min-width: 40em)';

/** Opens the home page on the current story, with the player's latest evidence. */
export function StoryHero({ showPracticeLink = false }: { showPracticeLink?: boolean }) {
  const { storySummary, storyNext, storyAction, getCarryForwardClues } = useChapterProgress();

  const provenFacts = storyNext ? getCarryForwardClues(storyNext.chapterId) : [];
  const latestFact = provenFacts[provenFacts.length - 1]?.fact;
  const waitingFor = storyNext?.isPlaceholder ? storyNext.chapterNumber : null;

  // The slip only lands when it says something the player hasn't seen here before
  const evidence = waitingFor ? `chapter-${waitingFor}` : (latestFact ?? 'intro');
  const [isNewEvidence] = useState(() => readString(STORAGE_KEYS.STORY_EVIDENCE_SEEN) !== evidence);
  useEffect(() => {
    writeString(STORAGE_KEYS.STORY_EVIDENCE_SEEN, evidence);
  }, [evidence]);

  return (
    <header className="relative isolate overflow-hidden bg-amber-950 text-white">
      <picture>
        <source media={WIDE_SCREEN} type="image/avif" srcSet={wide('avif')} sizes="100vw" />
        <source media={WIDE_SCREEN} type="image/webp" srcSet={wide('webp')} sizes="100vw" />
        <source type="image/avif" srcSet={close('avif')} sizes="100vw" />
        <img
          src={`${ART}/rook-close-640.webp`}
          srcSet={close('webp')}
          sizes="100vw"
          alt="Detective Rook Pemberton on the deck of the Utopia at sunset, notebook in hand and grinning"
          className="absolute inset-x-0 top-0 -z-20 h-72 w-full object-cover object-top text-transparent sm:h-full sm:object-[50%_3%]"
        />
      </picture>
      {/* Dusk falls over the side of the deck that carries the text */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-72 bg-gradient-to-t from-amber-950 via-amber-950/10 via-50% to-amber-950/90 to-85% sm:h-full sm:bg-gradient-to-r sm:from-amber-950/90 sm:from-0% sm:via-amber-950/85 sm:via-40% sm:to-transparent sm:to-65%"
      />

      <div className="mx-auto max-w-4xl px-4 pb-8 pt-4 md:pb-12 md:pt-8">
        <h1 className="text-[min(1.875rem,13vw)] font-black leading-tight tracking-tight md:text-4xl">Sleuthwork</h1>
        <p className="pr-[52px] text-amber-50">Daily mysteries. Pure deduction.</p>

        <div className="mt-36 sm:mt-10 sm:max-w-[min(25rem,55vw)]">
          <h2 className="text-[min(3rem,22vw)] font-black leading-[0.95] tracking-tight [text-wrap:balance] md:text-6xl">
            Murder on the Utopia
          </h2>
          <p className="mt-3 text-lg text-amber-100">Starring Detective Rook Pemberton</p>

          <div
            className={`mt-5 -rotate-1 rounded-sm bg-amber-50 px-4 py-3 text-amber-950 shadow-lg shadow-black/40 ${isNewEvidence ? 'animate-land' : ''}`}
          >
            {waitingFor ? (
              <p>
                <strong>Chapter {waitingFor - 1} is closed.</strong> Chapter {waitingFor} is still in the works.
              </p>
            ) : latestFact ? (
              <>
                <p>
                  <strong>You proved:</strong> {latestFact}
                </p>
                <p className="mt-1 text-sm text-amber-900">It's evidence in your next case.</p>
              </>
            ) : (
              <p>
                <strong>What you prove in one case</strong> becomes evidence in the next.
              </p>
            )}
          </div>

          {/* The link's ::after covers the hero, so the artwork is clickable too */}
          <Link
            to={storyAction.to}
            className="group mt-6 inline-flex min-h-[3.25rem] items-center gap-3 rounded-xl bg-amber-400 px-6 py-3 text-lg font-bold text-amber-950 transition-colors after:absolute after:inset-0 after:content-[''] hover:bg-amber-300 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-amber-200"
          >
            {storyAction.label}
            <ArrowRight
              aria-hidden="true"
              className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
            />
          </Link>
          {showPracticeLink && (
            <p className="mt-3 text-amber-100">
              New to logic grids?{' '}
              <a
                href="#practice"
                className="relative z-10 inline-block py-1 font-semibold text-white underline decoration-amber-400 decoration-2 underline-offset-4 hover:decoration-white"
              >
                Try a practice case
              </a>
            </p>
          )}
          {storySummary.puzzlesSolved > 0 && (
            <p className="mt-3 text-sm text-amber-100">
              {!waitingFor && `Chapter ${storySummary.chapterNum} of ${storySummary.totalChapters}: `}
              {storySummary.puzzlesSolved} {storySummary.puzzlesSolved === 1 ? 'case' : 'cases'} solved
            </p>
          )}
        </div>
      </div>
    </header>
  );
}
