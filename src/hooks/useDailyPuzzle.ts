import { useCallback, useEffect, useMemo, useState } from 'react';
import type { GridCell, Puzzle } from '../types/puzzle';
import { LAUNCH_EPOCH, STORAGE_KEYS } from '../constants';
import { addDays, getDaysDifference, getDaysSinceLaunch, getTodayDateString } from '../utils/dateUtils';
import { hasMarks, toMarks } from '../utils/marks';
import { getLiveStreak, isDailyRevealed, readSolvedDailyDates, recordDailySolve, saveSolvedDates } from '../utils/playerStats';
import { generatePuzzle } from '../utils/puzzleGenerator';
import { readCount, readJson, readString, removeKey, writeString } from '../utils/storage';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Where a day's progress is saved. Today's case has its own keys, reused each day. */
const getKeys = (date: string, isHistorical: boolean) =>
    isHistorical
        ? { completed: `daily-completed-${date}`, grid: `daily-grid-${date}`, time: `daily-time-${date}` }
        : {
              completed: STORAGE_KEYS.DAILY_PUZZLE_COMPLETED,
              grid: STORAGE_KEYS.DAILY_PUZZLE_GRID,
              time: STORAGE_KEYS.DAILY_PUZZLE_TIME,
          };

/**
 * Today's keys still hold the last day played on the first visit of a new day.
 * Files that progress under its own date, where the past case picks it up.
 */
const startNewDay = (today: string) => {
    const lastDate = readString(STORAGE_KEYS.DAILY_PUZZLE_DATE);
    if (lastDate === today) return;

    const current = getKeys(today, false);
    if (lastDate && DATE_PATTERN.test(lastDate)) {
        const past = getKeys(lastDate, true);
        const isSolved = readString(current.completed) === 'true';
        const grid = toMarks(readJson(current.grid));
        if (hasMarks(grid) && readString(past.completed) !== 'true') writeString(past.grid, JSON.stringify(grid));
        if (isSolved) {
            writeString(past.completed, 'true');
            writeString(past.time, String(readCount(current.time)));
        }
    }
    Object.values(current).forEach(removeKey);
    writeString(STORAGE_KEYS.DAILY_PUZZLE_DATE, today);
};

/** Yesterday's date, if that case has marks but was neither solved nor given up. */
const findUnfinished = (today: string): string | null => {
    const yesterday = addDays(today, -1);
    const { completed, grid } = getKeys(yesterday, true);
    const isOpen = readString(completed) !== 'true' && !isDailyRevealed(yesterday);
    return isOpen && hasMarks(toMarks(readJson(grid))) ? yesterday : null;
};

/** Progress on a daily case: today's, or a past one when given its date. */
export function useDailyPuzzle(targetDate?: string) {
    // Fixed for as long as the page is open; a new day reloads it
    const [{ currentDate, isHistorical, unfinishedDate }] = useState(() => {
        const today = getTodayDateString();
        const isPast = !!targetDate && targetDate !== today;
        // Also before opening a past case, which may be the one to file. Safe to run twice
        startNewDay(today);
        return {
            currentDate: targetDate || today,
            isHistorical: isPast,
            unfinishedDate: isPast ? null : findUnfinished(today),
        };
    });
    const keys = useMemo(() => getKeys(currentDate, isHistorical), [currentDate, isHistorical]);

    const [isCompleted, setIsCompleted] = useState(() => readString(keys.completed) === 'true');
    const [isRevealed, setIsRevealed] = useState(() => !isHistorical && isDailyRevealed(currentDate));
    const [gridState, setGridState] = useState<Record<string, GridCell>>(() => toMarks(readJson(keys.grid)));
    const [timeElapsed, setTimeElapsed] = useState(() => readCount(keys.time));
    const [streak, setStreak] = useState(() => getLiveStreak(getTodayDateString()));

    const puzzle = useMemo(
        (): Puzzle => generatePuzzle(currentDate, `daily-${getDaysSinceLaunch(LAUNCH_EPOCH, currentDate)}`),
        [currentDate]
    );

    // Check for new day periodically and on focus
    useEffect(() => {
        // A past case is never today's, so there is no new day to wait for
        if (isHistorical) return;

        const checkForNewDay = () => {
            if (getTodayDateString() !== currentDate) window.location.reload();
        };
        window.addEventListener('focus', checkForNewDay);
        const interval = setInterval(checkForNewDay, 60000);
        return () => {
            window.removeEventListener('focus', checkForNewDay);
            clearInterval(interval);
        };
    }, [currentDate, isHistorical]);

    const updateGridState = useCallback(
        (grid: Record<string, GridCell>) => {
            setGridState(grid);
            writeString(keys.grid, JSON.stringify(grid));
        },
        [keys]
    );

    const markComplete = (finalTime: number) => {
        setIsCompleted(true);
        setTimeElapsed(finalTime);

        // Past cases leave the streak alone
        if (!isHistorical) {
            // Before the streak changes: the old streak is evidence of earlier solves
            recordDailySolve(currentDate);

            const lastSolved = readString(STORAGE_KEYS.LAST_COMPLETED_DATE);
            const daysSince = lastSolved ? getDaysDifference(lastSolved, currentDate) : NaN;
            const newStreak = daysSince === 1 ? streak + 1 : daysSince === 0 ? Math.max(1, streak) : 1;
            setStreak(newStreak);
            writeString(STORAGE_KEYS.DAILY_STREAK, String(newStreak));
            writeString(STORAGE_KEYS.LAST_COMPLETED_DATE, currentDate);
        }
        writeString(keys.completed, 'true');
        writeString(keys.time, String(finalTime));
    };

    /** Giving up ends the streak, unless this day's case was solved already. */
    const endsStreak = !isHistorical && streak > 0 && !readSolvedDailyDates(currentDate).has(currentDate);

    /** Shows today's answer. The case is closed for the day and doesn't count as solved. */
    const giveUp = () => {
        if (isHistorical) return;
        if (endsStreak) {
            // The streak is evidence of earlier solves, so write those down before it goes
            saveSolvedDates(currentDate);
            setStreak(0);
            writeString(STORAGE_KEYS.DAILY_STREAK, '0');
        }
        setIsRevealed(true);
        writeString(STORAGE_KEYS.DAILY_PUZZLE_REVEALED, currentDate);
    };

    return {
        puzzle,
        currentDate,
        isHistorical,
        isCompleted,
        isRevealed,
        gridState,
        timeElapsed,
        streak,
        unfinishedDate,
        endsStreak,
        markComplete,
        giveUp,
        updateGridState,
    };
}
