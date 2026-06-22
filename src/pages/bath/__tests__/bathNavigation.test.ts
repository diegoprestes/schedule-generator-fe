import { describe, expect, it } from 'vitest';

import type { BathListItem } from '@/types/bath';

import { getBathNavigationState } from '../bathNavigation';

function createBaths(count: number): BathListItem[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `bath-${index}`,
    startDate: `2025-01-${String(count - index).padStart(2, '0')}`,
  }));
}

describe('getBathNavigationState', () => {
  it('returns disabled navigation for an empty list', () => {
    expect(getBathNavigationState([], undefined)).toEqual({
      currentIndex: -1,
      canGoBack: false,
      canGoForward: false,
      isOnCurrentScale: true,
      previousBathId: undefined,
      nextBathId: undefined,
      currentBathId: undefined,
    });
  });

  it('disables navigation when only one bath exists', () => {
    const baths = createBaths(1);

    expect(getBathNavigationState(baths, undefined)).toEqual({
      currentIndex: 0,
      canGoBack: false,
      canGoForward: false,
      isOnCurrentScale: true,
      previousBathId: undefined,
      nextBathId: undefined,
      currentBathId: 'bath-0',
    });
  });

  it('enables back and forward in the middle of the list', () => {
    const baths = createBaths(3);

    expect(getBathNavigationState(baths, 'bath-1')).toEqual({
      currentIndex: 1,
      canGoBack: true,
      canGoForward: true,
      isOnCurrentScale: false,
      previousBathId: 'bath-2',
      nextBathId: 'bath-0',
      currentBathId: 'bath-0',
    });
  });

  it('disables forward at the newest bath and back at the oldest', () => {
    const baths = createBaths(3);

    expect(getBathNavigationState(baths, 'bath-0')).toMatchObject({
      currentIndex: 0,
      canGoBack: true,
      canGoForward: false,
      isOnCurrentScale: true,
      nextBathId: undefined,
    });

    expect(getBathNavigationState(baths, 'bath-2')).toMatchObject({
      currentIndex: 2,
      canGoBack: false,
      canGoForward: true,
      isOnCurrentScale: false,
      previousBathId: undefined,
    });
  });

  it('defaults to the first bath when selectedId is undefined', () => {
    const baths = createBaths(2);

    expect(getBathNavigationState(baths, undefined).currentIndex).toBe(0);
  });

  it('falls back to index 0 when selectedId is not found', () => {
    const baths = createBaths(3);

    expect(getBathNavigationState(baths, 'missing-id')).toMatchObject({
      currentIndex: 0,
      isOnCurrentScale: true,
    });
  });
});
