import { useParams, Link, useNavigate } from 'react-router-dom';
import { BackLink } from '../components/BackLink';
import { Layout } from '../components/Layout';
import { StoryArt } from '../components/StoryArt';
import { chapters, isWritten } from '../data/chapters';
import { useChapterProgress } from '../hooks/useChapterProgress';
import ChapterProgressBar from '../components/ChapterProgressBar';
import { BookOpen, Hourglass } from 'lucide-react';
import { motion } from 'framer-motion';

function ChapterArtwork({ chapterId }: { chapterId: string }) {
  return (
    <div className="mb-8 w-full max-w-2xl aspect-video rounded-2xl overflow-hidden bg-card-quiet flex items-center justify-center border border-edge-story">
      <StoryArt
        art={chapterId}
        shape="wide"
        sizes="(min-width: 44em) 42rem, calc(100vw - 2rem)"
        fallback={<BookOpen aria-hidden="true" className="h-12 w-12 text-story" />}
      />
    </div>
  );
}

export default function ChapterPage() {
  const { chapterId } = useParams<{ chapterId: string }>();
  const navigate = useNavigate();
  const { getChapterProgress, canAccessPuzzle } = useChapterProgress();

  const chapter = chapters.find((c) => c.id === chapterId);
  const progress = chapter ? getChapterProgress(chapter.id) : undefined;

  if (!chapter) {
    return (
      <Layout maxWidth="4xl" title="Chapter not found">
        <div className="py-12 text-center">
          <h2 className="text-2xl font-bold text-red-400 mb-2">Chapter not found</h2>
          <Link to="/story" className="text-purple-400 hover:underline">
            ← Back to Story Mode
          </Link>
        </div>
      </Layout>
    );
  }

  const handlePuzzleClick = (index: number) => {
    if (canAccessPuzzle(chapter.id, index)) {
      navigate(`/story/${chapter.id}/${index}`);
    }
  };

  const total = chapter.puzzles.length;
  const completed = progress?.completedPuzzleIds.length ?? 0;
  const isChapterComplete = total > 0 && completed >= total;
  const nextChapter = chapters.find((c) => c.chapterNumber === chapter.chapterNumber + 1);
  const nextPuzzleIndex = progress?.currentPuzzleIndex ?? 0;

  return (
    <Layout maxWidth="4xl" title={`Chapter ${chapter.chapterNumber}: ${chapter.title}`}>
      <div className="relative z-10">
        <BackLink to="/story" tone="story" className="mb-6">
            Back to Story Mode
          </BackLink>

        <ChapterArtwork chapterId={chapter.id} />

        <div className="mb-8">
          <h1 className="mb-2 text-4xl font-bold text-ink md:text-5xl">
            Chapter {chapter.chapterNumber}: {chapter.title}
          </h1>
          <p className="text-lg text-ink-soft mb-4">{chapter.subtitle}</p>
          <p className="text-ink-soft leading-relaxed max-w-3xl">
            {chapter.description}
          </p>
        </div>

        {isWritten(chapter) ? (
          <>
            <ChapterProgressBar
              chapter={chapter}
              progress={progress}
              currentPuzzleIndex={nextPuzzleIndex}
              onPuzzleClick={handlePuzzleClick}
            />

            <div className="mt-8 space-y-4">
              {chapter.puzzles.map((puzzle, index) => {
                const canAccess = canAccessPuzzle(chapter.id, index);
                const isCompleted = progress?.completedPuzzleIds.includes(puzzle.id) ?? false;
                const isCurrent = index === nextPuzzleIndex && !isCompleted;
                const isFinale = index === total - 1;

                return (
                  <motion.div
                    key={puzzle.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    {canAccess ? (
                      <button
                        type="button"
                        onClick={() => handlePuzzleClick(index)}
                        className="w-full text-left bg-card rounded-xl p-5 border border-edge-story hover:border-story transition-colors shadow-lg flex flex-col sm:flex-row sm:items-center gap-4 group"
                      >
                        <div className="flex items-center gap-3 shrink-0">
                          <span
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                              isCompleted
                                ? 'bg-green-700 text-white'
                                : isCurrent
                                  ? 'bg-amber-400 text-amber-950 ring-4 ring-amber-500/30'
                                  : 'bg-gray-600 text-gray-300'
                            }`}
                          >
                            {isCompleted ? '✓' : isFinale ? '⚑' : index + 1}
                          </span>
                          <div>
                            <div className="font-bold text-ink">
                              {puzzle.title}
                            </div>
                            <div className="text-xs text-ink-soft capitalize">
                              {puzzle.difficulty}
                              {isFinale ? ' · Finale' : ''}
                            </div>
                          </div>
                        </div>
                        <p className="flex-1 text-sm text-ink-soft line-clamp-2">
                          {puzzle.backstory}
                        </p>
                        <span className="text-story font-semibold shrink-0 group-hover:translate-x-1 transition-transform">
                          {isCompleted ? 'Review' : 'Play'} →
                        </span>
                      </button>
                    ) : (
                      <div className="w-full text-left bg-card-quiet rounded-xl p-5 border border-edge-quiet">
                        <div className="flex items-center gap-3">
                          <span className="w-10 h-10 rounded-full border border-edge-quiet text-ink-soft flex items-center justify-center font-bold text-sm">
                            {isFinale ? '⚑' : index + 1}
                          </span>
                          <div>
                            <div className="font-bold text-ink">{puzzle.title}</div>
                            <div className="text-sm text-ink-soft">Locked. Solve the case before it first.</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </>
        ) : (
          <p className="flex items-center gap-3 rounded-2xl border border-edge-quiet bg-card-quiet p-5 text-lg text-ink">
            <Hourglass aria-hidden="true" className="h-6 w-6 shrink-0 text-story" />
            Coming soon. This chapter is still in the works.
          </p>
        )}

        {isChapterComplete && (
          <div className="mt-8 p-6 rounded-xl bg-done-soft border border-done text-center">
            <p className="text-done font-semibold mb-2">Chapter complete!</p>
            <p className="text-ink mb-4">
              {!nextChapter
                ? "You've finished the story. Well done, Detective."
                : isWritten(nextChapter)
                  ? `Chapter ${nextChapter.chapterNumber} is ready to play in Story Mode.`
                  : `Chapter ${nextChapter.chapterNumber} is still in the works.`}
            </p>
            <Link
              to="/story"
              className="inline-block px-6 py-2 bg-green-700 hover:bg-green-800 text-white font-bold rounded-lg transition-colors"
            >
              Back to Story Mode
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
}
