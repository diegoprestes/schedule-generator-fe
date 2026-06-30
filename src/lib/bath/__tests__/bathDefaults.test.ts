import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  addDays,
  getDefaultStartDate,
  getNextScheduleStartDate,
  getScheduleEndDate,
} from '@/lib/bath/bathDefaults';
import type { BathDay } from '@/types/bath';

describe('getScheduleEndDate', () => {
  it('returns the 12th active day without days off', () => {
    expect(getScheduleEndDate('2025-01-01')).toBe('2025-01-12');
  });

  it('skips days off when counting active days', () => {
    expect(getScheduleEndDate('2025-01-01', ['2025-01-05', '2025-01-06'])).toBe('2025-01-14');
  });
});

describe('getNextScheduleStartDate', () => {
  it('returns the day after the schedule end date', () => {
    expect(getNextScheduleStartDate('2025-01-01')).toBe('2025-01-13');
  });
});

describe('getDefaultStartDate', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-06-16T12:00:00'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns today when there is no source schedule', () => {
    expect(getDefaultStartDate(undefined)).toBe('2025-06-16');
  });

  it('returns the day after the last schedule day', () => {
    const schedule: BathDay[] = [
      { date: '2025-01-01', firstPair: ['A', 'B'], secondPair: ['C', 'D'] },
      { date: '2025-01-13', firstPair: ['A', 'B'], secondPair: ['C', 'D'] },
    ];

    expect(getDefaultStartDate(schedule)).toBe('2025-01-14');
  });

  it('does not reuse the last day when the previous schedule had days off', () => {
    const schedule: BathDay[] = Array.from({ length: 12 }, (_, index) => ({
      date: addDays('2025-01-01', index < 11 ? index : 12),
      firstPair: ['A', 'B'],
      secondPair: ['C', 'D'],
    }));

    expect(schedule[schedule.length - 1]?.date).toBe('2025-01-13');
    expect(getDefaultStartDate(schedule)).toBe('2025-01-14');
    expect(getNextScheduleStartDate('2025-01-01')).toBe('2025-01-13');
  });

  it('falls back to the next start date from source start date when schedule is empty', () => {
    expect(getDefaultStartDate([], '2025-01-01')).toBe('2025-01-13');
  });
});
