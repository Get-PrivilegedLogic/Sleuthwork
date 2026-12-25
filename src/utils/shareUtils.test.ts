import { expect, it } from 'vitest';
import { formatShareText } from './shareUtils';

it('names Sleuthwork and counts days properly', () => {
  const text = formatShareText('2026-12-24', 252, 1);
  expect(text).toContain('Sleuthwork Daily Case cracked!');
  expect(text).toContain('Time: 4:12');
  expect(text).toMatch(/Streak: 1 day\n/);
  expect(formatShareText('2026-12-24', 3900, 5)).toMatch(/Time: 1:05:00[\s\S]*5 days/);
});
