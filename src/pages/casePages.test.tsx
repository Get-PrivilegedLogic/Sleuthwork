import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '../constants';
import { ThemeProvider } from '../context/ThemeContext';
import { chapters } from '../data/chapters';
import { puzzles } from '../data/puzzles';
import type { Puzzle } from '../types/puzzle';
import { getTodayDateString } from '../utils/dateUtils';
import { generatePuzzle } from '../utils/puzzleGenerator';
import ChapterPuzzlePage from './ChapterPuzzlePage';
import DailyPuzzlePage from './DailyPuzzlePage';
import PuzzlePage from './PuzzlePage';

const classic = puzzles[0];
const storyCase = chapters[0].puzzles[0];

function open(path: string) {
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/puzzle/:id" element={<PuzzlePage />} />
          <Route path="/daily" element={<DailyPuzzlePage />} />
          <Route path="/daily/:date" element={<DailyPuzzlePage />} />
          <Route path="/story/:chapterId/:puzzleIndex" element={<ChapterPuzzlePage />} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  );
}

function answer(puzzle: Puzzle, right: boolean) {
  const { suspect, weapon, location } = puzzle.solution;
  const wrong = puzzle.suspects.find((s) => s.name !== suspect)!.name;
  const pick = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
  pick('Who is the culprit?', right ? suspect : wrong);
  pick('What was the weapon?', weapon);
  pick('Where did it happen?', location);
  fireEvent.click(screen.getByRole('button', { name: 'Check answer' }));
}

const giveUp = () => fireEvent.click(screen.getByRole('button', { name: /give up/i }));

beforeEach(() => {
  localStorage.clear();
  window.matchMedia ??= (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as never;
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('names every row, column and square of the grid', () => {
  open(`/puzzle/${classic.id}`);
  const table = screen.getByRole('table');
  classic.suspects.forEach(({ name }) => expect(within(table).getByRole('rowheader', { name })).toBeTruthy());
  classic.weapons.forEach(({ name }) => expect(within(table).getByRole('columnheader', { name })).toBeTruthy());

  const square = `${classic.suspects[0].name}, ${classic.weapons[0].name}`;
  fireEvent.click(screen.getByRole('button', { name: `${square}: not marked` }));
  fireEvent.click(screen.getByRole('button', { name: `${square}: ruled out` }));
  expect(screen.getByRole('button', { name: `${square}: confirmed` })).toBeTruthy();
});

it('unlocks hints after a wrong answer, then solves and moves focus to the result', () => {
  open(`/puzzle/${classic.id}`);
  expect(screen.queryByRole('heading', { name: 'Hints' })).toBeNull();
  answer(classic, false);
  expect(screen.getByRole('status').textContent).toContain('Not quite.');
  expect(screen.getByRole('heading', { name: 'Hints' })).toBeTruthy();

  answer(classic, true);
  expect(document.activeElement?.textContent).toBe('Case solved');
  expect(localStorage.getItem(STORAGE_KEYS.BEST_TIME(classic.id))).toBe('0');
  expect(screen.getByRole('link', { name: 'More cases' }).getAttribute('href')).toBe('/puzzles');
});

it('shows a solved case as solved, and lets it be played again from zero', () => {
  localStorage.setItem(STORAGE_KEYS.BEST_TIME(classic.id), '90');
  open(`/puzzle/${classic.id}`);
  expect(document.querySelector('header')?.textContent).toContain('Best time: 1:30');
  fireEvent.click(screen.getByRole('button', { name: 'Play it again' }));
  expect(localStorage.getItem(STORAGE_KEYS.CASE_ELAPSED(classic.id))).toBe('0');
  expect(screen.queryByRole('button', { name: 'Play it again' })).toBeNull();
});

it('remembers that sounds are off', () => {
  open(`/puzzle/${classic.id}`);
  const isOn = () => screen.getByRole('button', { name: 'Sounds' }).getAttribute('aria-pressed');
  expect(isOn()).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: 'Sounds' }));
  expect(isOn()).toBe('false');
  expect(localStorage.getItem(STORAGE_KEYS.SOUND_OFF)).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: 'Sounds' }));
});

it('does not count a classic case after giving up', () => {
  open(`/puzzle/${classic.id}`);
  answer(classic, false);
  giveUp();
  expect(screen.getByRole('heading', { name: 'The answer' })).toBeTruthy();
  expect(localStorage.getItem(STORAGE_KEYS.BEST_TIME(classic.id))).toBeNull();
});

it('opens the next story case after giving up, and it works', () => {
  open('/story/chapter-1/0');
  answer(storyCase, false);
  giveUp();
  fireEvent.click(screen.getByRole('link', { name: 'Next case' }));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(chapters[0].puzzles[1].title);
  expect(screen.getByRole('button', { name: 'Check answer' })).toBeTruthy();
});

it('asks before giving up on the Daily Case, then closes it', () => {
  open('/daily');
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  answer(generatePuzzle(getTodayDateString(), 'daily'), false);
  giveUp();
  expect(screen.getByRole('button', { name: 'Check answer' })).toBeTruthy();

  confirm.mockReturnValue(true);
  giveUp();
  expect(document.activeElement?.textContent).toBe('Case closed');
  expect(screen.queryByRole('button', { name: 'Copy result' })).toBeNull();
});

it.each([
  ['/puzzle/nope', 'Case not found'],
  ['/daily/2026-02-31', 'Case not found'],
  ['/daily/soon', 'Case not found'],
  ['/story/chapter-1/99', 'Case not found'],
  ['/story/chapter-1/3', 'Case locked'],
])('%s says "%s"', (path, title) => {
  open(path);
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(title);
  expect(document.title).toBe(`${title} | Sleuthwork`);
});
