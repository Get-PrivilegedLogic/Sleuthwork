import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { STORAGE_KEYS } from '../constants';
import { ThemeProvider } from '../context/ThemeContext';
import { chapters } from '../data/chapters';
import StoryModePage from './StoryModePage';

const cases = chapters[0].puzzles.map((puzzle) => puzzle.id);

function open(solved: number) {
  localStorage.setItem(
    STORAGE_KEYS.STORY_MODE_PROGRESS,
    JSON.stringify({
      currentChapterId: 'chapter-1',
      chapters: {
        'chapter-1': { chapterId: 'chapter-1', completedPuzzleIds: cases.slice(0, solved), currentPuzzleIndex: solved, unlockedAt: '' },
        ...(solved === cases.length && {
          'chapter-2': { chapterId: 'chapter-2', completedPuzzleIds: [], currentPuzzleIndex: 0, unlockedAt: '' },
        }),
      },
    })
  );
  render(
    <ThemeProvider>
      <MemoryRouter>
        <StoryModePage />
      </MemoryRouter>
    </ThemeProvider>
  );
}

beforeEach(() => {
  localStorage.clear();
  window.matchMedia ??= (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as never;
});
afterEach(cleanup);

it.each([
  [0, 'Start Chapter 1'],
  [2, 'Continue Chapter 1'],
  [cases.length, 'Review Chapter 1'],
])('with %i cases solved, offers "%s"', (solved, label) => {
  open(solved);
  expect(screen.getByRole('link', { name: label }).getAttribute('href')).toBe('/story/chapter-1');
});

it('says chapters without cases are coming soon instead of linking to them', () => {
  open(cases.length);
  expect(screen.getAllByRole('link', { name: /chapter/i })).toHaveLength(1);
  expect(screen.getAllByText(/coming soon/i)).toHaveLength(4);
  expect(document.title).toBe('Story Mode | Sleuthwork');
});
