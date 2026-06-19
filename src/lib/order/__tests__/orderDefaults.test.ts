import { describe, expect, it, vi } from 'vitest';

import type { ScheduleDay } from '@/types/order';

import {
  addDays,
  computeNextParticipantsOrder,
  formatFullDate,
  formatPeriodLabel,
  getDefaultStartDate,
  getNextScheduleStartDate,
  getScheduleEndDate,
  getTodayIsoDate,
  rotateParticipants,
} from '../orderDefaults';

describe('addDays', () => {
  it('adds days using UTC arithmetic', () => {
    expect(addDays('2025-01-01', 0)).toBe('2025-01-01');
    expect(addDays('2025-01-01', 19)).toBe('2025-01-20');
    expect(addDays('2025-01-01', 20)).toBe('2025-01-21');
  });

  it('handles month boundaries', () => {
    expect(addDays('2025-01-31', 1)).toBe('2025-02-01');
  });
});

describe('getScheduleEndDate', () => {
  it('returns startDate plus 19 days', () => {
    expect(getScheduleEndDate('2025-01-01')).toBe('2025-01-20');
  });
});

describe('getNextScheduleStartDate', () => {
  it('returns startDate plus 20 days', () => {
    expect(getNextScheduleStartDate('2025-01-01')).toBe('2025-01-21');
  });
});

describe('formatFullDate', () => {
  it('formats ISO date as DD/MM/YYYY', () => {
    expect(formatFullDate('2025-03-05')).toBe('05/03/2025');
  });
});

describe('formatPeriodLabel', () => {
  it('shows a 20-day period label', () => {
    expect(formatPeriodLabel('2025-01-01')).toBe('Período: 01/01/2025 a 20/01/2025');
  });
});

describe('getDefaultStartDate', () => {
  it('returns today when no source order exists', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2025, 5, 19));

    expect(getDefaultStartDate(undefined)).toBe('2025-06-19');

    vi.useRealTimers();
  });

  it('returns next schedule start when source order exists', () => {
    expect(getDefaultStartDate('2025-01-01')).toBe('2025-01-21');
  });
});

describe('rotateParticipants', () => {
  it('moves the last participant to the front', () => {
    expect(rotateParticipants(['A', 'B', 'C'])).toEqual(['C', 'A', 'B']);
  });

  it('returns a copy for single or empty lists', () => {
    expect(rotateParticipants(['A'])).toEqual(['A']);
    expect(rotateParticipants([])).toEqual([]);
  });
});

describe('computeNextParticipantsOrder', () => {
  function buildSchedule(
    startDate: string,
    participants: string[],
    daysOff: string[] = [],
  ): ScheduleDay[] {
    const daysOffSet = new Set(daysOff);
    let currentOrder = [...participants];
    const schedule: ScheduleDay[] = [];

    for (let i = 0; i < 20; i++) {
      const date = addDays(startDate, i);

      if (daysOffSet.has(date)) {
        schedule.push({ date, dayOff: true, participants: [] });
        continue;
      }

      schedule.push({
        date,
        dayOff: false,
        participants: [...currentOrder],
      });
      currentOrder = rotateParticipants(currentOrder);
    }

    return schedule;
  }

  it('computes the order after a full 20-day rotation', () => {
    const schedule = buildSchedule('2025-01-01', ['Jessica', 'Ana', 'Bete', 'Luana']);

    let expected = ['Jessica', 'Ana', 'Bete', 'Luana'];
    for (let i = 0; i < 20; i++) {
      expected = rotateParticipants(expected);
    }

    expect(computeNextParticipantsOrder(schedule)).toEqual(expected);
  });

  it('does not advance rotation on the last day when it is a day off', () => {
    const lastDay = getScheduleEndDate('2025-01-01');
    const schedule = buildSchedule('2025-01-01', ['Jessica', 'Ana', 'Bete', 'Luana'], [lastDay]);

    let expected = ['Jessica', 'Ana', 'Bete', 'Luana'];
    for (let i = 0; i < 19; i++) {
      expected = rotateParticipants(expected);
    }

    expect(computeNextParticipantsOrder(schedule)).toEqual(expected);
    expect(schedule[19]?.dayOff).toBe(true);
    expect(schedule[19]?.participants).toEqual([]);
  });
});

describe('getTodayIsoDate', () => {
  it('returns the local date in YYYY-MM-DD format', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2025, 0, 15));

    expect(getTodayIsoDate()).toBe('2025-01-15');

    vi.useRealTimers();
  });
});
