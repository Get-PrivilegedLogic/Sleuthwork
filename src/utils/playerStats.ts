import { puzzles as classicPuzzles } from '../data/puzzles';
import { LAUNCH_EPOCH, STORAGE_KEYS } from '../constants';
import { addDays, getDaysDifference, getDaysSinceLaunch } from './dateUtils';
import { generatePuzzle } from './puzzleGenerator';
import type { Puzzle } from '../types/puzzle';
import { hasMarks, toMarks } from './marks';
import { listKeys, readCount, readJson, readString, writeString } from './storage';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const PAST_DAILY_PREFIX = 'daily-completed-';

/** Dailies are listed in the archive from the day after the classics run out. */
const FIRST_ARCHIVED_DAILY = addDays(LAUNCH_EPOCH, classicPuzzles.length);

/**
 * Every date whose daily case the player is known to have solved.
 *
 * Solves made before the ledger existed are recovered where the evidence
 * remains: replayed past dates, plus the run of days the streak proves.
 */
export const readSolvedDailyDates = (today: string): Set<string> => {
    const dates = new Set<string>();
    const add = (date: unknown) => {
        if (typeof date === 'string' && DATE_PATTERN.test(date) && date >= LAUNCH_EPOCH && date <= today) {
            dates.add(date);
        }
    };

    const ledger = readJson(STORAGE_KEYS.DAILY_SOLVED_DATES);
    if (Array.isArray(ledger)) ledger.forEach(add);

    for (const key of listKeys()) {
        if (key.startsWith(PAST_DAILY_PREFIX) && readString(key) === 'true') {
            add(key.slice(PAST_DAILY_PREFIX.length));
        }
    }

    const lastSolved = readString(STORAGE_KEYS.LAST_COMPLETED_DATE) ?? '';
    if (DATE_PATTERN.test(lastSolved) && lastSolved <= today) {
        add(lastSolved);
        const streak = readCount(STORAGE_KEYS.DAILY_STREAK);
        for (let back = 1; back < streak; back++) {
            const date = addDays(lastSolved, -back);
            if (date < LAUNCH_EPOCH) break;
            add(date);
        }
    }

    return dates;
};

/**
 * Writes every known solved date to the ledger. Call before the stored streak
 * changes, because the streak is the only evidence of some older solves.
 */
export const saveSolvedDates = (today: string, newlySolved?: string): void => {
    const dates = readSolvedDailyDates(today);
    if (newlySolved) dates.add(newlySolved);
    // Keep later dates already on record, e.g. after a clock or timezone change
    const ledger = readJson(STORAGE_KEYS.DAILY_SOLVED_DATES);
    if (Array.isArray(ledger)) {
        ledger.forEach((d) => {
            if (typeof d === 'string' && DATE_PATTERN.test(d)) dates.add(d);
        });
    }
    writeString(STORAGE_KEYS.DAILY_SOLVED_DATES, JSON.stringify([...dates].sort()));
};

/** Adds a solved date to the ledger. Call before the stored streak changes. */
export const recordDailySolve = (date: string): void => saveSolvedDates(date, date);

/** Whether the player gave up on this day's Daily Case and saw the answer. */
export const isDailyRevealed = (date: string): boolean =>
    readString(STORAGE_KEYS.DAILY_PUZZLE_REVEALED) === date;

/**
 * Where a day's time and marks are. The day last played keeps the keys for
 * today's case until the daily page opens on a new day.
 */
const getSavedDaily = (date: string) =>
    readString(STORAGE_KEYS.DAILY_PUZZLE_DATE) === date
        ? { time: STORAGE_KEYS.DAILY_PUZZLE_TIME, grid: STORAGE_KEYS.DAILY_PUZZLE_GRID }
        : { time: `daily-time-${date}`, grid: `daily-grid-${date}` };

export const isClassicSolved = (puzzleId: string): boolean =>
    readString(STORAGE_KEYS.BEST_TIME(puzzleId)) !== null;

/** The current streak: 0 once a full day has passed without a solve. */
export const getLiveStreak = (today: string): number => {
    const lastSolved = readString(STORAGE_KEYS.LAST_COMPLETED_DATE) ?? '';
    if (!DATE_PATTERN.test(lastSolved)) return 0;
    return getDaysDifference(lastSolved, today) <= 1 ? readCount(STORAGE_KEYS.DAILY_STREAK) : 0;
};

export type CaseStatus =
    | { state: 'new' }
    | { state: 'started' }
    | { state: 'revealed' }
    | { state: 'solved'; seconds: number };

export const getTodayStatus = (today: string): CaseStatus => {
    // Today's keys are only cleared when the daily page opens, so check their date
    if (readString(STORAGE_KEYS.DAILY_PUZZLE_DATE) !== today) return { state: 'new' };
    if (readString(STORAGE_KEYS.DAILY_PUZZLE_COMPLETED) === 'true') {
        return { state: 'solved', seconds: readCount(STORAGE_KEYS.DAILY_PUZZLE_TIME) };
    }
    if (isDailyRevealed(today)) return { state: 'revealed' };
    return { state: hasMarks(toMarks(readJson(STORAGE_KEYS.DAILY_PUZZLE_GRID))) ? 'started' : 'new' };
};

export interface CaseLink {
    title: string;
    to: string;
    /** Difficulty and size, e.g. "Easy, 3 suspects" */
    detail: string;
}

export interface QuickPlay extends CaseLink {
    label: string;
}

const describeCase = ({ difficulty, suspects }: Puzzle): string =>
    `${difficulty[0].toUpperCase()}${difficulty.slice(1)}, ${suspects.length} suspects`;

const dailyCases = new Map<string, Puzzle>();

/** A date's daily case. The same date always gives the same case, so each is made once. */
export const getDailyCase = (date: string): Puzzle => {
    let puzzle = dailyCases.get(date);
    if (!puzzle) {
        puzzle = generatePuzzle(date, `daily-${getDaysSinceLaunch(LAUNCH_EPOCH, date)}`);
        dailyCases.set(date, puzzle);
    }
    return puzzle;
};

/** The dates of the daily cases in the archive, newest first. */
export const getArchivedDates = (today: string): string[] => {
    const dates: string[] = [];
    for (let date = today; date >= FIRST_ARCHIVED_DAILY; date = addDays(date, -1)) dates.push(date);
    return dates;
};

export const getClassicStatus = (puzzleId: string): CaseStatus => {
    if (isClassicSolved(puzzleId)) return { state: 'solved', seconds: readCount(STORAGE_KEYS.BEST_TIME(puzzleId)) };
    return { state: hasMarks(toMarks(readJson(STORAGE_KEYS.GRID_STATE(puzzleId)))) ? 'started' : 'new' };
};

export const getDailyStatus = (date: string, solvedDates: Set<string>): CaseStatus => {
    const saved = getSavedDaily(date);
    // Some older solves are known only from the streak, without a time
    if (solvedDates.has(date)) return { state: 'solved', seconds: readCount(saved.time) };
    if (isDailyRevealed(date)) return { state: 'revealed' };
    return { state: hasMarks(toMarks(readJson(saved.grid))) ? 'started' : 'new' };
};

const linkToClassic = (puzzle: Puzzle): CaseLink => ({
    title: puzzle.title,
    to: `/puzzle/${puzzle.id}`,
    detail: describeCase(puzzle),
});

/** Difficulty and size of a date's daily case. */
export const getDailyDetail = (date: string): string => describeCase(getDailyCase(date));

/**
 * The next unsolved case: classics first, then past dailies from the newest.
 * Today's case comes last because the Daily card already offers it.
 */
export const getQuickPlay = (today: string, solvedDates: Set<string>): QuickPlay => {
    const classic = classicPuzzles.find((p) => !isClassicSolved(p.id));
    if (classic) return { label: 'Quick Play', ...linkToClassic(classic) };

    let date = addDays(today, -1);
    while (date >= FIRST_ARCHIVED_DAILY && solvedDates.has(date)) date = addDays(date, -1);
    if (date < FIRST_ARCHIVED_DAILY) date = today;

    // Today's case is closed once its answer has been shown
    if (!solvedDates.has(date) && !(date === today && isDailyRevealed(today))) {
        const daily = getDailyCase(date);
        return {
            label: 'Quick Play',
            title: daily.title,
            detail: describeCase(daily),
            to: date === today ? '/daily' : `/daily/${date}`,
        };
    }

    return { label: 'Replay', ...linkToClassic(classicPuzzles[0]) };
};

/** The next unsolved hard case: classics first, then past dailies from the newest. */
export const getHardCase = (today: string, solvedDates: Set<string>): CaseLink | null => {
    const classic = classicPuzzles.find(
        (p) => (p.difficulty === 'hard' || p.difficulty === 'ludicrous') && !isClassicSolved(p.id)
    );
    if (classic) return linkToClassic(classic);

    for (let date = addDays(today, -1); date >= FIRST_ARCHIVED_DAILY; date = addDays(date, -1)) {
        if (solvedDates.has(date)) continue;
        const daily = getDailyCase(date);
        if (daily.difficulty === 'hard') return { title: daily.title, to: `/daily/${date}`, detail: describeCase(daily) };
    }
    return null;
};

/** How many cases the Case Archive lists: every classic, plus the dailies since. */
export const getArchiveSize = (today: string): number =>
    classicPuzzles.length + Math.max(0, getDaysDifference(FIRST_ARCHIVED_DAILY, today) + 1);

export interface CaseRecord {
    solved: number;
    released: number;
    allSolved: boolean;
}

/** Solved and released cases across classics, dailies and Story Mode. */
export const getCaseRecord = (
    today: string,
    solvedDates: Set<string>,
    story: { solved: number; playable: number }
): CaseRecord => {
    const classicsSolved = classicPuzzles.filter((p) => isClassicSolved(p.id)).length;
    const dailiesReleased = Math.max(0, getDaysDifference(FIRST_ARCHIVED_DAILY, today) + 1);
    const archivedDailiesSolved = [...solvedDates].filter((d) => d >= FIRST_ARCHIVED_DAILY).length;

    return {
        solved: classicsSolved + solvedDates.size + story.solved,
        released: getArchiveSize(today) + story.playable,
        allSolved:
            classicsSolved === classicPuzzles.length &&
            archivedDailiesSolved >= dailiesReleased &&
            story.solved >= story.playable,
    };
};
