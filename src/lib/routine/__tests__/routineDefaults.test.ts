import { describe, expect, it, vi } from 'vitest';

import type { RoutineWeek } from '@/types/routine';

import {
  computeNextParticipantsOrder,
  formatPeriodLabel,
  getDefaultStartDate,
  getMondayOnOrBefore,
  getNextScheduleStartDate,
  getScheduleEndDate,
  isMonday,
  rotateParticipants,
} from '../routineDefaults';

describe('getScheduleEndDate', () => {
  it('returns startDate plus 21 days', () => {
    expect(getScheduleEndDate('2025-06-02')).toBe('2025-06-23');
  });
});

describe('getNextScheduleStartDate', () => {
  it('returns startDate plus 28 days', () => {
    expect(getNextScheduleStartDate('2025-06-02')).toBe('2025-06-30');
  });
});

describe('getMondayOnOrBefore', () => {
  it('returns the same date when it is already a Monday', () => {
    expect(getMondayOnOrBefore('2025-06-02')).toBe('2025-06-02');
  });

  it('returns the previous Monday for other weekdays', () => {
    expect(getMondayOnOrBefore('2025-06-19')).toBe('2025-06-16');
  });

  it('returns the previous Monday for Sunday', () => {
    expect(getMondayOnOrBefore('2025-06-22')).toBe('2025-06-16');
  });
});

describe('isMonday', () => {
  it('returns true only for Mondays', () => {
    expect(isMonday('2025-06-02')).toBe(true);
    expect(isMonday('2025-06-03')).toBe(false);
  });
});

describe('formatPeriodLabel', () => {
  it('shows a 4-week period label', () => {
    expect(formatPeriodLabel('2025-06-02')).toBe('Período: 02/06/2025 a 23/06/2025');
  });
});

describe('getDefaultStartDate', () => {
  it('returns the Monday of the current week when no source routine exists', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2025, 5, 19));

    expect(getDefaultStartDate(undefined)).toBe('2025-06-16');

    vi.useRealTimers();
  });

  it('returns the next routine start when a source routine exists', () => {
    expect(getDefaultStartDate('2025-06-02')).toBe('2025-06-30');
  });
});

describe('rotateParticipants', () => {
  it('moves the first participant to the end', () => {
    expect(rotateParticipants(['A', 'B', 'C'])).toEqual(['B', 'C', 'A']);
  });

  it('returns a copy for single or empty lists', () => {
    expect(rotateParticipants(['A'])).toEqual(['A']);
    expect(rotateParticipants([])).toEqual([]);
  });
});

describe('computeNextParticipantsOrder', () => {
  function buildSchedule(participants: string[], weeks = 4): RoutineWeek[] {
    let currentOrder = [...participants];
    const schedule: RoutineWeek[] = [];

    for (let index = 0; index < weeks; index++) {
      schedule.push({
        date: `2025-06-${String(2 + index * 7).padStart(2, '0')}`,
        participants: [...currentOrder],
      });
      currentOrder = rotateParticipants(currentOrder);
    }

    return schedule;
  }

  it('returns the order after rotating once per week', () => {
    const schedule = buildSchedule(['A', 'B', 'C']);

    expect(computeNextParticipantsOrder(schedule)).toEqual(['B', 'C', 'A']);
  });

  it('returns an empty list when schedule is empty', () => {
    expect(computeNextParticipantsOrder([])).toEqual([]);
  });
});
