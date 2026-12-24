import { beforeEach, describe, expect, it, vi } from 'vitest';
import { puzzles } from '../data/puzzles';
import { STORAGE_KEYS } from '../constants';
import { addDays, getDaysDifference } from './dateUtils';
import {
    getArchiveSize,
    getCaseRecord,
    getDailyDetail,
    getHardCase,
    getLiveStreak,
    getQuickPlay,
    getTodayStatus,
    readSolvedDailyDates,
    recordDailySolve,
} from './playerStats';

const TODAY = '2026-12-24';
const NO_STORY = { solved: 0, playable: 6 };
const set = (key: string, value: string) => localStorage.setItem(key, value);
const solveClassics = () => puzzles.forEach((p) => set(STORAGE_KEYS.BEST_TIME(p.id), '60'));
const setStreak = (days: number | string, last: string) => {
    set(STORAGE_KEYS.DAILY_STREAK, String(days));
    set(STORAGE_KEYS.LAST_COMPLETED_DATE, last);
};

describe('playerStats', () => {
    beforeEach(() => {
        vi.restoreAllMocks();
        localStorage.clear();
    });

    it('starts a new player at zero', () => {
        const dates = readSolvedDailyDates(TODAY);
        expect(dates.size).toBe(0);
        expect(getLiveStreak(TODAY)).toBe(0);
        expect(getTodayStatus(TODAY)).toEqual({ state: 'new' });
        expect(getCaseRecord(TODAY, dates, NO_STORY)).toEqual({ solved: 0, released: 333, allSolved: false });
        expect(getQuickPlay(TODAY, dates).to).toBe(`/puzzle/${puzzles[0].id}`);
    });

    it('counts classic, daily and story solves together', () => {
        set(STORAGE_KEYS.BEST_TIME(puzzles[0].id), '60');
        set('daily-completed-2026-05-01', 'true');
        recordDailySolve(TODAY);
        const dates = readSolvedDailyDates(TODAY);
        expect(getCaseRecord(TODAY, dates, { solved: 2, playable: 6 }).solved).toBe(5);
    });

    it('recovers the days an existing streak proves, and keeps them after it resets', () => {
        setStreak(4, '2026-12-20');
        expect(readSolvedDailyDates(TODAY).size).toBe(4);
        recordDailySolve(TODAY);
        setStreak(1, TODAY);
        expect([...readSolvedDailyDates(TODAY)].sort()).toEqual([
            '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', TODAY,
        ]);
    });

    it('does not count one date twice', () => {
        set('daily-completed-2026-12-24', 'true');
        recordDailySolve(TODAY);
        recordDailySolve(TODAY);
        expect(readSolvedDailyDates(TODAY).size).toBe(1);
    });

    it('keeps a streak through yesterday and drops it after a missed day', () => {
        setStreak(41, TODAY);
        expect(getLiveStreak(TODAY)).toBe(41);
        setStreak(41, '2026-12-23');
        expect(getLiveStreak(TODAY)).toBe(41);
        setStreak(41, '2026-12-22');
        expect(getLiveStreak(TODAY)).toBe(0);
    });

    it("reports today's case only when the saved state is from today", () => {
        set(STORAGE_KEYS.DAILY_PUZZLE_DATE, TODAY);
        set(STORAGE_KEYS.DAILY_PUZZLE_GRID, '{"a":"empty"}');
        expect(getTodayStatus(TODAY)).toEqual({ state: 'new' });
        set(STORAGE_KEYS.DAILY_PUZZLE_GRID, '{"a":"cross"}');
        expect(getTodayStatus(TODAY)).toEqual({ state: 'started' });
        set(STORAGE_KEYS.DAILY_PUZZLE_COMPLETED, 'true');
        set(STORAGE_KEYS.DAILY_PUZZLE_TIME, '252');
        expect(getTodayStatus(TODAY)).toEqual({ state: 'solved', seconds: 252 });
        expect(getTodayStatus('2026-12-25')).toEqual({ state: 'new' });
    });

    it('never offers a solved case as Quick Play while unsolved ones remain', () => {
        solveClassics();
        expect(getQuickPlay(TODAY, new Set()).to).toBe('/daily/2026-12-23');
        expect(getQuickPlay(TODAY, new Set(['2026-12-23'])).to).toBe('/daily/2026-12-22');

        const everyDay = new Set<string>();
        for (let d = '2026-02-15'; d <= TODAY; d = addDays(d, 1)) everyDay.add(d);
        expect(getQuickPlay(TODAY, everyDay).label).toBe('Replay');
        const allButToday = new Set(everyDay);
        allButToday.delete(TODAY);
        expect(getQuickPlay(TODAY, allButToday).to).toBe('/daily');
        expect(getCaseRecord(TODAY, everyDay, { solved: 6, playable: 6 }).allSolved).toBe(true);
        expect(getCaseRecord(TODAY, everyDay, NO_STORY).allSolved).toBe(false);
    });

    it('describes cases by difficulty and size', () => {
        expect(getQuickPlay(TODAY, new Set()).detail).toBe('Easy, 3 suspects');
        expect(getDailyDetail(TODAY)).toMatch(/^(Easy, 3|Medium, 4|Hard, 5) suspects$/);
        expect(getArchiveSize(TODAY)).toBe(327);
    });

    it('offers unsolved hard cases until none are left', () => {
        const firstHard = puzzles.find((p) => p.difficulty === 'hard')!;
        expect(getHardCase(TODAY, new Set())?.to).toBe(`/puzzle/${firstHard.id}`);
        set(STORAGE_KEYS.BEST_TIME(firstHard.id), '60');
        expect(getHardCase(TODAY, new Set())?.to).not.toBe(`/puzzle/${firstHard.id}`);

        solveClassics();
        const daily = getHardCase(TODAY, new Set())!;
        expect(daily.detail).toBe('Hard, 5 suspects');
        const date = daily.to.replace('/daily/', '');
        expect(date < TODAY).toBe(true);
        expect(getHardCase(TODAY, new Set([date]))?.to).not.toBe(daily.to);

        const everyDay = new Set<string>();
        for (let d = '2026-02-15'; d <= TODAY; d = addDays(d, 1)) everyDay.add(d);
        expect(getHardCase(TODAY, everyDay)).toBeNull();
    });

    it('survives malformed values', () => {
        setStreak('lots', TODAY);
        set(STORAGE_KEYS.DAILY_SOLVED_DATES, '{broken');
        set('daily-completed-someday', 'true');
        set('daily-completed-2099-01-01', 'true');
        expect(getLiveStreak(TODAY)).toBe(0);
        expect(readSolvedDailyDates(TODAY).size).toBe(1);
        setStreak(999999999, TODAY);
        expect(readSolvedDailyDates(TODAY).size).toBe(327);
    });

    it('survives blocked storage', () => {
        const blocked = () => { throw new Error('blocked'); };
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
        expect(() => recordDailySolve(TODAY)).not.toThrow();
        expect(getLiveStreak(TODAY)).toBe(0);
        expect(getTodayStatus(TODAY)).toEqual({ state: 'new' });
    });

    it('counts calendar days across clock changes', () => {
        for (const [a, b] of [['2026-03-07', '2026-03-08'], ['2026-03-08', '2026-03-09'],
            ['2026-03-28', '2026-03-29'], ['2026-03-29', '2026-03-30'], ['2026-10-31', '2026-11-01'], ['2026-11-01', '2026-11-02']]) {
            expect(getDaysDifference(a, b)).toBe(1);
            expect(addDays(a, 1)).toBe(b);
        }
    });
});
