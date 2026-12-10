import { expect, it } from 'vitest';
import { isWinterSeason, winterThemeEnabled } from './winter-theme';

it.each([
  [new Date(2025, 10, 30), false],
  [new Date(2025, 11, 1), true],
  [new Date(2025, 1, 28), true],
  [new Date(2024, 1, 29), true],
  [new Date(2025, 2, 1), false],
])('uses the device calendar for the winter season (%s)', (date, expected) => {
  expect(isWinterSeason(date)).toBe(expected);
  expect(winterThemeEnabled(date, true)).toBe(false);
});
