import { act, renderHook } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { chapters } from '../data/chapters';
import { getSolvedIds, useChapterProgress } from './useChapterProgress';

const [chapter, nextChapter] = chapters;

beforeEach(() => localStorage.clear());

it('moves the story on after giving up, without counting a solve', () => {
  const { result } = renderHook(() => useChapterProgress());
  act(() => result.current.markPuzzleComplete(chapter.id, 0, { revealed: true }));

  expect(result.current.canAccessPuzzle(chapter.id, 1)).toBe(true);
  expect(result.current.storySummary.puzzlesSolved).toBe(0);

  // Solving it later counts, and giving up on a replay doesn't take that away
  act(() => result.current.markPuzzleComplete(chapter.id, 0));
  expect(result.current.storySummary.puzzlesSolved).toBe(1);
  act(() => result.current.markPuzzleComplete(chapter.id, 0, { revealed: true }));
  expect(getSolvedIds(result.current.getChapterProgress(chapter.id))).toEqual([chapter.puzzles[0].id]);
  expect(result.current.getChapterProgress(chapter.id)?.currentPuzzleIndex).toBe(1);
});

it('unlocks the next chapter once every case is finished', () => {
  const { result } = renderHook(() => useChapterProgress());
  chapter.puzzles.forEach((_, index) => {
    expect(result.current.isChapterUnlocked(nextChapter.id)).toBe(false);
    act(() => result.current.markPuzzleComplete(chapter.id, index));
  });
  expect(result.current.isChapterUnlocked(nextChapter.id)).toBe(true);
});
