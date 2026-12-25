import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createCaseTimer } from './useCaseTimer';

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

it('carries on after a reload, and stops when the case is over', () => {
  const first = createCaseTimer('case', 0);
  first.start();
  vi.advanceTimersByTime(5000);
  first.pause();

  const second = createCaseTimer('case', 0);
  expect(second.getSeconds()).toBe(5);
  second.start();
  vi.advanceTimersByTime(2000);
  second.finish();
  second.start();
  vi.advanceTimersByTime(9000);
  expect(second.getSeconds()).toBe(7);
});

it('starts from the best time when a solved case has no saved time', () => {
  const timer = createCaseTimer('old', 90);
  expect(timer.getSeconds()).toBe(90);
  timer.restart();
  expect(createCaseTimer('old', 90).getSeconds()).toBe(0);
});
