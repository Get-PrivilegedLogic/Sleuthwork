import { chapter1 } from './chapter-1';
import { chapter2 } from './chapter-2';
import { chapter3 } from './chapter-3';
import { chapter4 } from './chapter-4';
import { chapter5 } from './chapter-5';
import type { Chapter } from '../../types/chapterTypes';

export const chapters: Chapter[] = [
    chapter1,
    chapter2,
    chapter3,
    chapter4,
    chapter5,
];

export { chapter1, chapter2, chapter3, chapter4, chapter5 };

/** Chapters still in the works hold one placeholder case with no suspects. */
export const isWritten = (chapter: Chapter) => chapter.puzzles.some((puzzle) => puzzle.suspects.length > 0);
