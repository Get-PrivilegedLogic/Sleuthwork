import type { GridCell } from '../types/puzzle';

/** What tapping a grid square does: rule out, confirm, clear. */
export const nextMark: Record<GridCell, GridCell> = { empty: 'cross', cross: 'check', check: 'empty' };

export const markName: Record<GridCell, string> = { empty: 'not marked', cross: 'ruled out', check: 'confirmed' };

/** Grid marks from storage, without anything malformed. */
export const toMarks = (value: unknown): Record<string, GridCell> => {
  if (!value || typeof value !== 'object') return {};
  return Object.fromEntries(
    Object.entries(value).filter(([, mark]) => mark === 'empty' || mark === 'check' || mark === 'cross')
  );
};

export const hasMarks = (grid: Record<string, GridCell>): boolean =>
  Object.values(grid).some((mark) => mark !== 'empty');
