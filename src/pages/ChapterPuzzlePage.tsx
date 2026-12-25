import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { BackLink } from '../components/BackLink';
import { ButtonLink } from '../components/Button';
import { CaseBoard } from '../components/CaseBoard';
import { CaseMessage } from '../components/CaseMessage';
import { Layout } from '../components/Layout';
import NarrativePanel, { type NarrativeTheme } from '../components/NarrativePanel';
import { STORAGE_KEYS } from '../constants';
import { chapters } from '../data/chapters';
import { useChapterProgress } from '../hooks/useChapterProgress';
import type { Chapter } from '../types/chapterTypes';
import type { GridCell } from '../types/puzzle';
import { toMarks } from '../utils/marks';
import { readCount, readJson, readString, writeString } from '../utils/storage';

const CHAPTER_THEMES: Record<string, NarrativeTheme> = {
  'chapter-1': 'teal',
  'chapter-2': 'amber',
  'chapter-3': 'slate',
  'chapter-4': 'red',
  'chapter-5': 'indigo',
};

type Progress = ReturnType<typeof useChapterProgress>;

function StoryCase({ chapter, index, progress }: { chapter: Chapter; index: number; progress: Progress }) {
  const puzzle = chapter.puzzles[index];
  const gridKey = STORAGE_KEYS.CHAPTER_GRID(chapter.id, index);
  const bestKey = STORAGE_KEYS.CHAPTER_PUZZLE_TIME(chapter.id, index);
  const [grid, setGrid] = useState(() => toMarks(readJson(gridKey)));
  const [bestTime] = useState(() => (readString(bestKey) === null ? null : readCount(bestKey)));

  const saveGrid = (next: Record<string, GridCell>) => {
    setGrid(next);
    writeString(gridKey, JSON.stringify(next));
  };

  const theme = CHAPTER_THEMES[chapter.id] ?? 'teal';
  const passages = (position: 'before' | 'after') =>
    puzzle.narratives
      .filter((narrative) => narrative.position === position)
      .map((narrative) => <NarrativePanel key={narrative.text} narrative={narrative} theme={theme} />);

  // Only what earlier cases proved, so replaying a case doesn't give its own answer away
  const facts = progress.getCarryForwardClues(chapter.id).filter((clue) => clue.puzzleIndex < index);
  const hasNext = index + 1 < chapter.puzzles.length;

  const ending = (
    <>
      {passages('after')}
      <div className="flex flex-wrap gap-3">
        {hasNext && (
          <ButtonLink to={`/story/${chapter.id}/${index + 1}`} look="story">
            Next case
          </ButtonLink>
        )}
        <ButtonLink to={`/story/${chapter.id}`} look={hasNext ? 'quiet' : 'story'}>
          Back to Chapter {chapter.chapterNumber}
        </ButtonLink>
      </div>
    </>
  );

  return (
    <Layout maxWidth="6xl" title={puzzle.title}>
      <BackLink to={`/story/${chapter.id}`} tone="story" className="mb-6">
        Back to {chapter.title}
      </BackLink>
      <CaseBoard
        puzzle={puzzle}
        caseKey={`${chapter.id}-${index}`}
        bestTime={bestTime}
        grid={grid}
        onGridChange={saveGrid}
        tone="story"
        intro={
          <>
            {passages('before')}
            {facts.length > 0 && (
              <details open className="my-6 rounded-2xl border border-edge-story bg-story-soft px-5 md:px-6">
                <summary className="min-h-14 cursor-pointer content-center text-lg font-bold text-ink">What you've proved so far</summary>
                <ul className="max-w-[68ch] list-outside list-disc space-y-2 pb-5 pl-5 text-ink marker:text-story">
                  {facts.map(({ fact }) => (
                    <li key={fact}>{fact}</li>
                  ))}
                </ul>
              </details>
            )}
          </>
        }
        onSolved={(seconds) => {
          if (bestTime === null || seconds < bestTime) writeString(bestKey, String(seconds));
          progress.markPuzzleComplete(chapter.id, index);
        }}
        onGiveUp={() => progress.markPuzzleComplete(chapter.id, index, { revealed: true })}
        afterSolved={
          <>
            <p className="text-lg text-ink">Rook Pemberton would be proud.</p>
            {ending}
          </>
        }
        afterRevealed={
          <>
            <p className="text-lg text-ink">The story goes on, but this case doesn't count as solved.</p>
            {ending}
          </>
        }
      />
    </Layout>
  );
}

export default function ChapterPuzzlePage() {
  const { chapterId, puzzleIndex } = useParams<{ chapterId: string; puzzleIndex: string }>();
  const progress = useChapterProgress();
  const chapter = chapters.find((c) => c.id === chapterId);
  const index = Number(puzzleIndex);
  const puzzle = chapter?.puzzles[index];

  if (!chapter || !puzzle) {
    return (
      <CaseMessage title="Case not found" link={{ to: '/story', label: 'Back to Story Mode' }}>
        There's no story case at this address.
      </CaseMessage>
    );
  }

  const backToChapter = { to: `/story/${chapter.id}`, label: `Back to Chapter ${chapter.chapterNumber}` };
  // Chapters still in the works hold a placeholder with no suspects
  if (puzzle.suspects.length === 0) {
    return (
      <CaseMessage title="Coming soon" link={{ to: '/story', label: 'Back to Story Mode' }}>
        Chapter {chapter.chapterNumber} is still in the works.
      </CaseMessage>
    );
  }
  if (!progress.canAccessPuzzle(chapter.id, index)) {
    return (
      <CaseMessage title="Case locked" link={backToChapter}>
        Finish the cases before this one first.
      </CaseMessage>
    );
  }
  return <StoryCase key={puzzle.id} chapter={chapter} index={index} progress={progress} />;
}
