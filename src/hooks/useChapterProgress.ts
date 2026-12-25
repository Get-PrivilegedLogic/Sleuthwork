import { useCallback, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../constants';
import type { StoryModeProgress, ChapterProgress } from '../types/chapterTypes';
import { chapters } from '../data/chapters';
import { readJson, writeString } from '../utils/storage';

const DEFAULT_PROGRESS: StoryModeProgress = {
  currentChapterId: 'chapter-1',
  chapters: {
    'chapter-1': {
      chapterId: 'chapter-1',
      completedPuzzleIds: [],
      currentPuzzleIndex: 0,
      unlockedAt: new Date().toISOString(),
    },
  },
};

function loadProgress(): StoryModeProgress {
  const saved = readJson(STORAGE_KEYS.STORY_MODE_PROGRESS) as Partial<StoryModeProgress> | null;
  if (!saved?.chapters || typeof saved.chapters !== 'object' || typeof saved.currentChapterId !== 'string') {
    return DEFAULT_PROGRESS;
  }
  // Drop malformed chapter entries so one bad record can't break the page
  const valid = Object.entries(saved.chapters).filter(
    ([, cp]) => Array.isArray(cp?.completedPuzzleIds) && Number.isInteger(cp.currentPuzzleIndex)
  );
  return { currentChapterId: saved.currentChapterId, chapters: Object.fromEntries(valid) };
}

function saveProgress(progress: StoryModeProgress): void {
  writeString(STORAGE_KEYS.STORY_MODE_PROGRESS, JSON.stringify(progress));
}

const isRevealed = (cp: ChapterProgress | undefined, puzzleId: string): boolean =>
  Array.isArray(cp?.revealedPuzzleIds) && cp.revealedPuzzleIds.includes(puzzleId);

/** The finished cases the player solved, leaving out those they gave up on. */
export const getSolvedIds = (cp: ChapterProgress | undefined): string[] =>
  (cp?.completedPuzzleIds ?? []).filter((id) => !isRevealed(cp, id));

const startChapter = (chapterId: string): ChapterProgress => ({
  chapterId,
  completedPuzzleIds: [],
  currentPuzzleIndex: 0,
  unlockedAt: new Date().toISOString(),
});

export function useChapterProgress() {
  const [progress, setProgress] = useState<StoryModeProgress>(loadProgress);

  const persist = useCallback((next: StoryModeProgress) => {
    setProgress(next);
    saveProgress(next);
  }, []);

  const getChapterProgress = useCallback(
    (chapterId: string): ChapterProgress | undefined => {
      return progress.chapters[chapterId];
    },
    [progress.chapters]
  );

  const isChapterUnlocked = useCallback(
    (chapterId: string): boolean => {
      const index = chapters.findIndex((c) => c.id === chapterId);
      if (index <= 0) return true;
      const prevChapter = chapters[index - 1];
      const prev = progress.chapters[prevChapter.id];
      if (!prev) return false;
      const total = prevChapter.puzzles.length;
      return prev.completedPuzzleIds.length >= total && prev.currentPuzzleIndex >= total;
    },
    [progress.chapters]
  );

  const canAccessPuzzle = useCallback(
    (chapterId: string, puzzleIndex: number): boolean => {
      if (!isChapterUnlocked(chapterId)) return false;
      const chapter = chapters.find((c) => c.id === chapterId);
      if (!chapter || puzzleIndex < 0 || puzzleIndex >= chapter.puzzles.length) return false;
      const cp = progress.chapters[chapterId];
      const currentIndex = cp?.currentPuzzleIndex ?? 0;
      const completed = new Set(cp?.completedPuzzleIds ?? []);
      const puzzleId = chapter.puzzles[puzzleIndex].id;
      return puzzleIndex <= currentIndex || completed.has(puzzleId);
    },
    [progress.chapters, isChapterUnlocked]
  );

  /**
   * Finishes a case, which unlocks the next one. With `revealed`, the player
   * gave up: the story goes on, but the case doesn't count as solved.
   */
  const markPuzzleComplete = useCallback(
    (chapterId: string, puzzleIndex: number, { revealed = false } = {}) => {
      const chapterIndex = chapters.findIndex((c) => c.id === chapterId);
      const chapter = chapters[chapterIndex];
      const puzzle = chapter?.puzzles[puzzleIndex];
      if (!puzzle) return;

      const cp = progress.chapters[chapterId] ?? startChapter(chapterId);
      const isFinished = cp.completedPuzzleIds.includes(puzzle.id);
      // Nothing to add, unless a case given up on earlier is now solved
      if (isFinished && (revealed || !isRevealed(cp, puzzle.id))) return;

      const otherRevealed = cp.completedPuzzleIds.filter((id) => isRevealed(cp, id)).filter((id) => id !== puzzle.id);
      const updated: ChapterProgress = {
        ...cp,
        completedPuzzleIds: isFinished ? cp.completedPuzzleIds : [...cp.completedPuzzleIds, puzzle.id],
        revealedPuzzleIds: revealed ? [...otherRevealed, puzzle.id] : otherRevealed,
        currentPuzzleIndex: Math.max(cp.currentPuzzleIndex, puzzleIndex + 1),
      };
      const nextChapters = { ...progress.chapters, [chapterId]: updated };

      const nextChapter = chapters[chapterIndex + 1];
      if (nextChapter && updated.currentPuzzleIndex >= chapter.puzzles.length) {
        nextChapters[nextChapter.id] ??= startChapter(nextChapter.id);
      }
      persist({ currentChapterId: chapterId, chapters: nextChapters });
    },
    [progress, persist]
  );

  const markChapterComplete = useCallback(
    (chapterId: string) => {
      const index = chapters.findIndex((c) => c.id === chapterId);
      if (index < 0 || index >= chapters.length - 1) return;
      const nextChapter = chapters[index + 1];
      const next = { ...progress };
      next.chapters[nextChapter.id] = {
        chapterId: nextChapter.id,
        completedPuzzleIds: [],
        currentPuzzleIndex: 0,
        unlockedAt: new Date().toISOString(),
      };
      next.currentChapterId = nextChapter.id;
      persist(next);
    },
    [progress, persist]
  );

  const getCarryForwardClues = useCallback(
    (chapterId: string): { puzzleIndex: number; fact: string }[] => {
      const chapter = chapters.find((c) => c.id === chapterId);
      const cp = progress.chapters[chapterId];
      if (!chapter || !cp) return [];
      const completedIds = new Set(cp.completedPuzzleIds);
      const out: { puzzleIndex: number; fact: string }[] = [];
      chapter.puzzles.forEach((p, idx) => {
        if (!completedIds.has(p.id) || !p.carryForwardClues) return;
        p.carryForwardClues.forEach((c) => {
          out.push({ puzzleIndex: idx, fact: c.fact });
        });
      });
      out.sort((a, b) => a.puzzleIndex - b.puzzleIndex);
      return out;
    },
    [progress.chapters]
  );

  const storySummary = useMemo(() => {
    let chapterNum = 0;
    let puzzlesSolved = 0;
    for (const c of chapters) {
      const cp = progress.chapters[c.id];
      if (cp) {
        chapterNum = c.chapterNumber;
        puzzlesSolved += getSolvedIds(cp).length;
      }
    }
    const totalChapters = chapters.length;
    // Placeholder cases have no suspects and can't be solved
    const playablePuzzles = chapters.flatMap((c) => c.puzzles).filter((p) => p.suspects.length > 0).length;
    return { chapterNum, puzzlesSolved, totalChapters, playablePuzzles };
  }, [progress.chapters]);

  /** The first unfinished case in the chapters reached so far, or null when none is left. */
  const storyNext = (() => {
    for (const c of chapters) {
      const cp = progress.chapters[c.id];
      const puzzleIndex = cp?.currentPuzzleIndex ?? 0;
      const puzzle = c.puzzles[puzzleIndex];
      if (cp && puzzle) {
        return {
          chapterId: c.id,
          puzzleIndex,
          chapterNumber: c.chapterNumber,
          title: puzzle.title,
          isPlaceholder: puzzle.suspects.length === 0,
        };
      }
    }
    return null;
  })();

  /** What the story button says, and where it goes. */
  const storyAction = (() => {
    const hasStarted = Object.values(progress.chapters).some((cp) => cp.completedPuzzleIds.length > 0);
    if (!hasStarted) return { label: 'Start Story Mode', to: '/story' };
    if (!storyNext || storyNext.isPlaceholder) return { label: 'Review Story Mode', to: '/story' };
    return { label: `Continue: ${storyNext.title}`, to: `/story/${storyNext.chapterId}/${storyNext.puzzleIndex}` };
  })();

  return {
    progress,
    getChapterProgress,
    isChapterUnlocked,
    canAccessPuzzle,
    markPuzzleComplete,
    markChapterComplete,
    getCarryForwardClues,
    storySummary,
    storyNext,
    storyAction,
  };
}
