import type { Difficulty } from '../types/puzzle';

/** Easiest first. */
export const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard', 'ludicrous'];

export const DIFFICULTY_COLOR: Record<Difficulty, string> = {
  easy: 'text-done',
  medium: 'text-hint',
  hard: 'text-bad',
  ludicrous: 'text-finch',
};
