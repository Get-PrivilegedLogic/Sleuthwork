// Timer constants
export const TIMER_INTERVAL_MS = 1000;

// LocalStorage keys
export const STORAGE_KEYS = {
  GRID_STATE: (puzzleId: string) => `grid-${puzzleId}`,
  BEST_TIME: (puzzleId: string) => `best-time-${puzzleId}`,
  HINTS_UNLOCKED: (puzzleId: string) => `hints-unlocked-${puzzleId}`,

  /** Time spent so far, solved or not */
  CASE_ELAPSED: (caseKey: string) => `elapsed-${caseKey}`,

  SOUND_OFF: 'sound-off',

  // Daily puzzle keys
  DAILY_PUZZLE_DATE: 'daily-puzzle-date',
  DAILY_PUZZLE_COMPLETED: 'daily-puzzle-completed',
  DAILY_PUZZLE_GRID: 'daily-puzzle-grid',
  DAILY_PUZZLE_TIME: 'daily-puzzle-time',
  /** Holds the date the player gave up on, so it needs no clearing */
  DAILY_PUZZLE_REVEALED: 'daily-puzzle-revealed',
  DAILY_STREAK: 'daily-streak',
  LAST_COMPLETED_DATE: 'last-completed-date',
  DAILY_SOLVED_DATES: 'daily-solved-dates',

  // Chapter / Story Mode keys
  STORY_MODE_PROGRESS: 'story-mode-progress',
  STORY_EVIDENCE_SEEN: 'story-evidence-seen',
  CHAPTER_GRID: (chapterId: string, puzzleIndex: number) =>
    `chapter-grid-${chapterId}-${puzzleIndex}`,
  CHAPTER_PUZZLE_TIME: (chapterId: string, puzzleIndex: number) =>
    `chapter-time-${chapterId}-${puzzleIndex}`,
} as const;

// The date the app was launched (Day 1)
// For existing puzzles 1-14 to align with early February 2026
export const LAUNCH_EPOCH = '2026-02-01';
