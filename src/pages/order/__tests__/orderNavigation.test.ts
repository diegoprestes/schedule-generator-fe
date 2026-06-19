import { describe, expect, it } from 'vitest';

import type { OrderListItem } from '@/types/order';

import { getOrderNavigationState } from '../orderNavigation';

function createOrders(count: number): OrderListItem[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `order-${index}`,
    startDate: `2025-01-${String(count - index).padStart(2, '0')}`,
  }));
}

describe('getOrderNavigationState', () => {
  it('returns disabled navigation for an empty list', () => {
    expect(getOrderNavigationState([], undefined)).toEqual({
      currentIndex: -1,
      canGoBack: false,
      canGoForward: false,
      isOnCurrentScale: true,
      previousOrderId: undefined,
      nextOrderId: undefined,
      currentOrderId: undefined,
    });
  });

  it('disables navigation when only one order exists', () => {
    const orders = createOrders(1);

    expect(getOrderNavigationState(orders, undefined)).toEqual({
      currentIndex: 0,
      canGoBack: false,
      canGoForward: false,
      isOnCurrentScale: true,
      previousOrderId: undefined,
      nextOrderId: undefined,
      currentOrderId: 'order-0',
    });
  });

  it('enables back and forward in the middle of the list', () => {
    const orders = createOrders(3);

    expect(getOrderNavigationState(orders, 'order-1')).toEqual({
      currentIndex: 1,
      canGoBack: true,
      canGoForward: true,
      isOnCurrentScale: false,
      previousOrderId: 'order-2',
      nextOrderId: 'order-0',
      currentOrderId: 'order-0',
    });
  });

  it('disables forward at the newest order and back at the oldest', () => {
    const orders = createOrders(3);

    expect(getOrderNavigationState(orders, 'order-0')).toMatchObject({
      currentIndex: 0,
      canGoBack: true,
      canGoForward: false,
      isOnCurrentScale: true,
      nextOrderId: undefined,
    });

    expect(getOrderNavigationState(orders, 'order-2')).toMatchObject({
      currentIndex: 2,
      canGoBack: false,
      canGoForward: true,
      isOnCurrentScale: false,
      previousOrderId: undefined,
    });
  });

  it('defaults to the first order when selectedId is undefined', () => {
    const orders = createOrders(2);

    expect(getOrderNavigationState(orders, undefined).currentIndex).toBe(0);
  });

  it('falls back to index 0 when selectedId is not found', () => {
    const orders = createOrders(3);

    expect(getOrderNavigationState(orders, 'missing-id')).toMatchObject({
      currentIndex: 0,
      isOnCurrentScale: true,
    });
  });
});
