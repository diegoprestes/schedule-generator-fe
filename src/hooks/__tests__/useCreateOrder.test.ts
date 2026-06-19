import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as ordersApi from '@/lib/api/orders';
import type { OrderScheduleResponse } from '@/types/order';

import { useCreateOrder } from '../useCreateOrder';

describe('useCreateOrder', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('creates an order and returns the response', async () => {
    const created: OrderScheduleResponse = {
      id: '1',
      startDate: '2025-01-01',
      schedule: [],
    };
    const createOrderMock = vi.spyOn(ordersApi, 'createOrder').mockResolvedValue(created);

    const { result } = renderHook(() => useCreateOrder());

    let response: OrderScheduleResponse | undefined;

    await act(async () => {
      response = await result.current.createOrder({
        startDate: '2025-01-01',
        participants: ['A', 'B'],
      });
    });

    expect(createOrderMock).toHaveBeenCalledWith({
      startDate: '2025-01-01',
      participants: ['A', 'B'],
    });
    expect(response).toEqual(created);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('sets error and rethrows when createOrder fails', async () => {
    vi.spyOn(ordersApi, 'createOrder').mockRejectedValue(new Error('Validation failed'));

    const { result } = renderHook(() => useCreateOrder());

    await act(async () => {
      await expect(
        result.current.createOrder({
          startDate: '2025-01-01',
          participants: ['A'],
        }),
      ).rejects.toThrow('Validation failed');
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error?.message).toBe('Validation failed');
    });
  });
});
