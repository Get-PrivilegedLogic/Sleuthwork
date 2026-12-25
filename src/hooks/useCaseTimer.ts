import { useEffect, useState } from 'react';
import { STORAGE_KEYS, TIMER_INTERVAL_MS } from '../constants';
import { readCount, readString, writeString } from '../utils/storage';

export interface CaseTimer {
  getSeconds: () => number;
  subscribe: (listener: () => void) => () => void;
  start: () => void;
  pause: () => void;
  /** Stops for good, once the case is over */
  finish: () => void;
  restart: () => void;
}

/** Counts the time spent on a case, carrying on after a reload. */
export const createCaseTimer = (caseKey: string, startAt: number): CaseTimer => {
  const key = STORAGE_KEYS.CASE_ELAPSED(caseKey);
  const listeners = new Set<() => void>();
  let seconds = readString(key) === null ? startAt : readCount(key);
  let interval: number | undefined;
  let isFinished = false;

  const set = (value: number) => {
    seconds = value;
    writeString(key, String(value));
    listeners.forEach((listener) => listener());
  };
  const pause = () => window.clearInterval(interval);

  return {
    getSeconds: () => seconds,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    start: () => {
      pause();
      if (!isFinished) interval = window.setInterval(() => set(seconds + 1), TIMER_INTERVAL_MS);
    },
    pause,
    finish: () => {
      isFinished = true;
      pause();
    },
    restart: () => set(0),
  };
};

/**
 * The page doesn't re-render as the timer ticks; only what subscribes to it does.
 * `startAt` is used when there is no saved time.
 */
export function useCaseTimer(caseKey: string, startAt = 0): CaseTimer {
  const [timer] = useState(() => createCaseTimer(caseKey, startAt));
  useEffect(() => {
    timer.start();
    return timer.pause;
  }, [timer]);
  return timer;
}
