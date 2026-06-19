import { afterEach, describe, expect, it, vi } from 'vitest';

import type { CreateOrderBody, OrderScheduleResponse } from '@/types/order';

import * as client from '../client';
import { createOrder, deleteOrder, getOrder, listOrders } from '../orders';

describe('orders api', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('listOrders calls GET /schedule/orders', async () => {
    const requestMock = vi.spyOn(client, 'request').mockResolvedValue([]);

    await listOrders();

    expect(requestMock).toHaveBeenCalledWith('/schedule/orders');
  });

  it('getOrder calls GET /schedule/orders/:id', async () => {
    const requestMock = vi.spyOn(client, 'request').mockResolvedValue({} as OrderScheduleResponse);

    await getOrder('abc');

    expect(requestMock).toHaveBeenCalledWith('/schedule/orders/abc');
  });

  it('createOrder calls POST /schedule/orders with JSON body', async () => {
    const body: CreateOrderBody = {
      startDate: '2025-01-01',
      participants: ['A', 'B'],
      daysOff: ['2025-01-03'],
    };
    const requestMock = vi.spyOn(client, 'request').mockResolvedValue({} as OrderScheduleResponse);

    await createOrder(body);

    expect(requestMock).toHaveBeenCalledWith('/schedule/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
  });

  it('deleteOrder calls DELETE /schedule/orders/:id', async () => {
    const requestMock = vi.spyOn(client, 'request').mockResolvedValue(undefined);

    await deleteOrder('abc');

    expect(requestMock).toHaveBeenCalledWith('/schedule/orders/abc', {
      method: 'DELETE',
    });
  });
});
