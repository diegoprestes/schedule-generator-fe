import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as ordersApi from '@/lib/api/orders';
import type { OrderListItem } from '@/types/order';

import { useOrders } from '../useOrders';

describe('useOrders', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads orders on mount', async () => {
    const items: OrderListItem[] = [{ id: '1', startDate: '2025-01-01' }];
    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue(items);

    const { result } = renderHook(() => useOrders());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(items);
    expect(result.current.error).toBeNull();
  });

  it('sets error when listOrders fails', async () => {
    vi.spyOn(ordersApi, 'listOrders').mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useOrders());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error?.message).toBe('Network error');
    expect(result.current.data).toBeUndefined();
  });

  it('refetch reloads orders', async () => {
    const listOrdersMock = vi
      .spyOn(ordersApi, 'listOrders')
      .mockResolvedValueOnce([{ id: '1', startDate: '2025-01-01' }])
      .mockResolvedValueOnce([{ id: '2', startDate: '2025-02-01' }]);

    const { result } = renderHook(() => useOrders());

    await waitFor(() => {
      expect(result.current.data).toEqual([{ id: '1', startDate: '2025-01-01' }]);
    });

    await result.current.refetch();

    await waitFor(() => {
      expect(result.current.data).toEqual([{ id: '2', startDate: '2025-02-01' }]);
    });

    expect(listOrdersMock).toHaveBeenCalledTimes(2);
  });
});
