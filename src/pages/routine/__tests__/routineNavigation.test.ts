import { describe, expect, it } from 'vitest';

import type { RoutineListItem } from '@/types/routine';

import { getRoutineNavigationState } from '../routineNavigation';

function createRoutines(count: number): RoutineListItem[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `routine-${index}`,
    startDate: `2025-01-${String(count - index).padStart(2, '0')}`,
  }));
}

describe('getRoutineNavigationState', () => {
  it('returns disabled navigation for an empty list', () => {
    expect(getRoutineNavigationState([], undefined)).toEqual({
      currentIndex: -1,
      canGoBack: false,
      canGoForward: false,
      isOnCurrentScale: true,
      previousRoutineId: undefined,
      nextRoutineId: undefined,
      currentRoutineId: undefined,
    });
  });

  it('disables navigation when only one routine exists', () => {
    const routines = createRoutines(1);

    expect(getRoutineNavigationState(routines, undefined)).toEqual({
      currentIndex: 0,
      canGoBack: false,
      canGoForward: false,
      isOnCurrentScale: true,
      previousRoutineId: undefined,
      nextRoutineId: undefined,
      currentRoutineId: 'routine-0',
    });
  });

  it('enables back and forward in the middle of the list', () => {
    const routines = createRoutines(3);

    expect(getRoutineNavigationState(routines, 'routine-1')).toEqual({
      currentIndex: 1,
      canGoBack: true,
      canGoForward: true,
      isOnCurrentScale: false,
      previousRoutineId: 'routine-2',
      nextRoutineId: 'routine-0',
      currentRoutineId: 'routine-0',
    });
  });

  it('disables forward at the newest routine and back at the oldest', () => {
    const routines = createRoutines(3);

    expect(getRoutineNavigationState(routines, 'routine-0')).toMatchObject({
      currentIndex: 0,
      canGoBack: true,
      canGoForward: false,
      isOnCurrentScale: true,
      nextRoutineId: undefined,
    });

    expect(getRoutineNavigationState(routines, 'routine-2')).toMatchObject({
      currentIndex: 2,
      canGoBack: false,
      canGoForward: true,
      isOnCurrentScale: false,
      previousRoutineId: undefined,
    });
  });

  it('defaults to the first routine when selectedId is undefined', () => {
    const routines = createRoutines(2);

    expect(getRoutineNavigationState(routines, undefined).currentIndex).toBe(0);
  });

  it('falls back to index 0 when selectedId is not found', () => {
    const routines = createRoutines(3);

    expect(getRoutineNavigationState(routines, 'missing-id')).toMatchObject({
      currentIndex: 0,
      isOnCurrentScale: true,
    });
  });
});
