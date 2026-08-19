import { describe, expect, it } from 'vitest';

import type { NurseShiftListItem } from '@/types/nurseShift';

import { getNurseShiftNavigationState } from '../nurseShiftNavigation';

function createItems(count: number): NurseShiftListItem[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `shift-${index}`,
    startDate: `2025-01-${String(count - index).padStart(2, '0')}`,
  }));
}

describe('getNurseShiftNavigationState', () => {
  it('returns disabled navigation for an empty list', () => {
    expect(getNurseShiftNavigationState([], undefined)).toEqual({
      currentIndex: -1,
      canGoBack: false,
      canGoForward: false,
      isOnCurrentScale: true,
      previousNurseShiftId: undefined,
      nextNurseShiftId: undefined,
      currentNurseShiftId: undefined,
    });
  });

  it('disables navigation when only one item exists', () => {
    const items = createItems(1);

    expect(getNurseShiftNavigationState(items, undefined)).toEqual({
      currentIndex: 0,
      canGoBack: false,
      canGoForward: false,
      isOnCurrentScale: true,
      previousNurseShiftId: undefined,
      nextNurseShiftId: undefined,
      currentNurseShiftId: 'shift-0',
    });
  });

  it('enables back and forward in the middle of the list', () => {
    const items = createItems(3);

    expect(getNurseShiftNavigationState(items, 'shift-1')).toEqual({
      currentIndex: 1,
      canGoBack: true,
      canGoForward: true,
      isOnCurrentScale: false,
      previousNurseShiftId: 'shift-2',
      nextNurseShiftId: 'shift-0',
      currentNurseShiftId: 'shift-0',
    });
  });

  it('disables forward at the newest item and back at the oldest', () => {
    const items = createItems(3);

    expect(getNurseShiftNavigationState(items, 'shift-0')).toMatchObject({
      currentIndex: 0,
      canGoBack: true,
      canGoForward: false,
      isOnCurrentScale: true,
      nextNurseShiftId: undefined,
    });

    expect(getNurseShiftNavigationState(items, 'shift-2')).toMatchObject({
      currentIndex: 2,
      canGoBack: false,
      canGoForward: true,
      isOnCurrentScale: false,
      previousNurseShiftId: undefined,
    });
  });

  it('defaults to the first item when selectedId is undefined', () => {
    const items = createItems(2);

    expect(getNurseShiftNavigationState(items, undefined).currentIndex).toBe(0);
  });

  it('falls back to index 0 when selectedId is not found', () => {
    const items = createItems(3);

    expect(getNurseShiftNavigationState(items, 'missing-id')).toMatchObject({
      currentIndex: 0,
      isOnCurrentScale: true,
    });
  });
});
