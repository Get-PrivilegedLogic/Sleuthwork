import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useDailyPuzzle } from './useDailyPuzzle';
import { STORAGE_KEYS } from '../constants';
import { getTodayStatus, readSolvedDailyDates } from '../utils/playerStats';
import * as dateUtils from '../utils/dateUtils';

// Mock dateUtils
vi.mock('../utils/dateUtils', async () => {
    const actual = await vi.importActual('../utils/dateUtils');
    return {
        ...actual,
        getTodayDateString: vi.fn(),
    };
});

describe('useDailyPuzzle', () => {
    const mockToday = '2026-02-02';
    const mockYesterday = '2026-02-01';

    beforeEach(() => {
        localStorage.clear();
        vi.mocked(dateUtils.getTodayDateString).mockReturnValue(mockToday);
    });

    it('initializes with default state for a new player', () => {
        const { result } = renderHook(() => useDailyPuzzle());

        expect(result.current.isCompleted).toBe(false);
        expect(result.current.streak).toBe(0);
        expect(result.current.gridState).toEqual({});
    });

    it('keeps streak if completing consecutive days', () => {
        // Setup: completed yesterday
        localStorage.setItem(STORAGE_KEYS.DAILY_STREAK, '5');
        localStorage.setItem(STORAGE_KEYS.LAST_COMPLETED_DATE, mockYesterday);

        const { result } = renderHook(() => useDailyPuzzle());

        act(() => {
            result.current.markComplete(120);
        });

        expect(result.current.streak).toBe(6);
        expect(result.current.isCompleted).toBe(true);
    });

    it('resets streak if a day is missed', () => {
        // Setup: completed 2 days ago
        localStorage.setItem(STORAGE_KEYS.DAILY_STREAK, '5');
        localStorage.setItem(STORAGE_KEYS.LAST_COMPLETED_DATE, '2026-01-31');

        const { result } = renderHook(() => useDailyPuzzle());

        act(() => {
            result.current.markComplete(120);
        });

        expect(result.current.streak).toBe(1);
    });

    it('persists grid state to localStorage', () => {
        const { result } = renderHook(() => useDailyPuzzle());

        const newState = { 'Alice-Poison': 'check' as const };
        act(() => {
            result.current.updateGridState(newState);
        });

        expect(localStorage.getItem(STORAGE_KEYS.DAILY_PUZZLE_GRID)).toBe(JSON.stringify(newState));
    });

    it('records a solved daily so it still counts on later days', () => {
        const { result } = renderHook(() => useDailyPuzzle());

        act(() => {
            result.current.markComplete(120);
        });

        expect(localStorage.getItem(STORAGE_KEYS.DAILY_SOLVED_DATES)).toBe(JSON.stringify([mockToday]));
    });

    it('ends the streak on giving up, without counting a solve or losing old ones', () => {
        localStorage.setItem(STORAGE_KEYS.DAILY_STREAK, '1');
        localStorage.setItem(STORAGE_KEYS.LAST_COMPLETED_DATE, mockYesterday);
        const { result } = renderHook(() => useDailyPuzzle());
        expect(result.current.endsStreak).toBe(true);

        act(() => result.current.giveUp());

        expect(result.current).toMatchObject({ isRevealed: true, isCompleted: false, streak: 0 });
        expect(localStorage.getItem(STORAGE_KEYS.DAILY_STREAK)).toBe('0');
        expect([...readSolvedDailyDates(mockToday)]).toEqual([mockYesterday]);
        expect(getTodayStatus(mockToday)).toEqual({ state: 'revealed' });

        // Still closed after a reload, and open again the next day with a streak from 1
        expect(renderHook(() => useDailyPuzzle()).result.current.isRevealed).toBe(true);
        vi.mocked(dateUtils.getTodayDateString).mockReturnValue('2026-02-03');
        const next = renderHook(() => useDailyPuzzle()).result;
        expect(next.current.isRevealed).toBe(false);
        act(() => next.current.markComplete(60));
        expect(next.current.streak).toBe(1);
    });

    it("keeps the streak on giving up when that day's case was solved already", () => {
        localStorage.setItem(STORAGE_KEYS.DAILY_STREAK, '4');
        localStorage.setItem(STORAGE_KEYS.LAST_COMPLETED_DATE, mockYesterday);
        localStorage.setItem(`daily-completed-${mockToday}`, 'true');
        const { result } = renderHook(() => useDailyPuzzle());
        act(() => result.current.giveUp());
        expect(result.current.streak).toBe(4);
    });

    it("keeps an unfinished case under its own date when the day changes", () => {
        const first = renderHook(() => useDailyPuzzle()).result;
        act(() => first.current.updateGridState({ a: 'cross' }));

        vi.mocked(dateUtils.getTodayDateString).mockReturnValue('2026-02-03');
        const next = renderHook(() => useDailyPuzzle()).result;
        expect(next.current).toMatchObject({ gridState: {}, unfinishedDate: mockToday });

        const past = renderHook(() => useDailyPuzzle(mockToday)).result;
        expect(past.current.gridState).toEqual({ a: 'cross' });
        act(() => past.current.markComplete(60));
        expect(renderHook(() => useDailyPuzzle()).result.current.unfinishedDate).toBeNull();
    });

    it("files a solved case under its own date without counting it twice", () => {
        const first = renderHook(() => useDailyPuzzle()).result;
        act(() => first.current.markComplete(60));
        vi.mocked(dateUtils.getTodayDateString).mockReturnValue('2026-02-03');
        expect(renderHook(() => useDailyPuzzle(mockToday)).result.current).toMatchObject({ isCompleted: true, timeElapsed: 60 });
        expect(readSolvedDailyDates('2026-02-03').size).toBe(1);
        expect(renderHook(() => useDailyPuzzle()).result.current).toMatchObject({ isCompleted: false, streak: 1 });
    });

    it('saves a cleared grid', () => {
        const { result } = renderHook(() => useDailyPuzzle());
        act(() => result.current.updateGridState({ a: 'cross' }));
        act(() => result.current.updateGridState({}));
        expect(renderHook(() => useDailyPuzzle()).result.current.gridState).toEqual({});
    });

    it('opens with malformed or blocked storage', () => {
        localStorage.setItem(STORAGE_KEYS.DAILY_PUZZLE_DATE, mockToday);
        localStorage.setItem(STORAGE_KEYS.DAILY_PUZZLE_GRID, '{broken');
        localStorage.setItem(STORAGE_KEYS.DAILY_STREAK, 'lots');
        expect(renderHook(() => useDailyPuzzle()).result.current).toMatchObject({ gridState: {}, streak: 0 });

        const blocked = () => { throw new Error('blocked'); };
        const spies = (['getItem', 'setItem', 'removeItem'] as const).map((name) =>
            vi.spyOn(Storage.prototype, name).mockImplementation(blocked)
        );
        const { result } = renderHook(() => useDailyPuzzle());
        act(() => result.current.markComplete(60));
        expect(result.current.isCompleted).toBe(true);
        spies.forEach((spy) => spy.mockRestore());
    });

    it('does not watch for a new day while replaying a past case', () => {
        const listen = vi.spyOn(window, 'addEventListener');
        const { unmount } = renderHook(() => useDailyPuzzle(mockYesterday));
        expect(listen.mock.calls.some(([type]) => type === 'focus')).toBe(false);
        unmount();

        renderHook(() => useDailyPuzzle());
        expect(listen.mock.calls.some(([type]) => type === 'focus')).toBe(true);
        listen.mockRestore();
    });
});
