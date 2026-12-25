import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '../constants';
import { ThemeProvider } from '../context/ThemeContext';
import { puzzles } from '../data/puzzles';
import * as dateUtils from '../utils/dateUtils';
import PuzzleArchive from './PuzzleArchive';

vi.mock('../utils/dateUtils', async () => ({
  ...(await vi.importActual('../utils/dateUtils')),
  getTodayDateString: vi.fn(),
}));

const open = (path = '/puzzles') =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>
        <PuzzleArchive />
      </MemoryRouter>
    </ThemeProvider>
  );

const card = (label: string) => screen.getByRole('link', { name: new RegExp(`, ${label}$`) }).closest('li')!;

beforeEach(() => {
  localStorage.clear();
  vi.mocked(dateUtils.getTodayDateString).mockReturnValue('2026-12-24');
  window.matchMedia ??= (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as never;
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('lists classics first, then months from the newest, down to the first daily', () => {
  open();
  const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
  expect(headings.slice(0, 3)).toEqual(['Classic cases', 'December 2026', 'November 2026']);
  expect(headings.at(-1)).toBe('February 2026');
  expect(screen.getByRole('status').textContent).toBe('327 cases');
  expect(within(card('Today, December 24')).getByRole('link').getAttribute('href')).toBe('/daily');
  expect(within(card('December 1')).getByRole('link').getAttribute('href')).toBe('/daily/2026-12-01');

  expect(screen.queryByRole('link', { name: /, February 15$/ })).toBeNull();
  fireEvent.click(screen.getByText('February 2026'));
  expect(card('February 15')).toBeTruthy();
  fireEvent.click(screen.getByText('February 2026'));
});

it('shows solved and started cases, classic and daily', () => {
  localStorage.setItem(STORAGE_KEYS.BEST_TIME(puzzles[0].id), '90');
  localStorage.setItem(STORAGE_KEYS.BEST_TIME(puzzles[1].id), 'damaged');
  localStorage.setItem(STORAGE_KEYS.DAILY_SOLVED_DATES, '["2026-12-20"]');
  localStorage.setItem('daily-completed-2026-12-21', 'true');
  localStorage.setItem('daily-time-2026-12-21', '65');
  localStorage.setItem('daily-grid-2026-12-22', '{"a":"cross"}');
  // Yesterday's marks are still under today's keys until the daily page opens
  localStorage.setItem(STORAGE_KEYS.DAILY_PUZZLE_DATE, '2026-12-23');
  localStorage.setItem(STORAGE_KEYS.DAILY_PUZZLE_GRID, '{"a":"cross"}');
  open();
  expect(card('Classic 1').textContent).toContain('Solved in 1:30');
  expect(card('Classic 2').textContent).toMatch(/Solved(?! in)/);
  expect(card('December 20').textContent).toContain('Solved');
  expect(card('December 21').textContent).toContain('Solved in 1:05');
  expect(card('December 22').textContent).toContain('Started');
  expect(card('December 23').textContent).toContain('Started');
  expect(card('Today, December 24').textContent).not.toContain('Started');
  expect(screen.getByText('2 of 24 solved')).toBeTruthy();
});

it('filters by difficulty and unsolved, and offers a way out when nothing matches', () => {
  puzzles.forEach((p) => localStorage.setItem(STORAGE_KEYS.BEST_TIME(p.id), '60'));
  open();
  fireEvent.click(screen.getByRole('button', { name: 'ludicrous' }));
  const ludicrous = puzzles.filter((p) => p.difficulty === 'ludicrous').length;
  expect(screen.getByRole('status').textContent).toBe(`${ludicrous} cases`);
  fireEvent.click(screen.getByRole('checkbox', { name: 'Unsolved only' }));
  expect(screen.getByRole('status').textContent).toBe('No cases match.');
  fireEvent.click(screen.getByRole('button', { name: 'Show all cases' }));
  expect(screen.getByRole('status').textContent).toBe('327 cases');
});

it('opens when storage is blocked', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  open();
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Case Archive');
});
