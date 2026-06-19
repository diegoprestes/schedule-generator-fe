import type { CreateOrderBody, OrderListItem, OrderScheduleResponse } from '@/types/order';

import { request } from './client';

export function listOrders(): Promise<OrderListItem[]> {
  return request<OrderListItem[]>('/schedule/orders');
}

export function getOrder(id: string): Promise<OrderScheduleResponse> {
  return request<OrderScheduleResponse>(`/schedule/orders/${id}`);
}

export function createOrder(body: CreateOrderBody): Promise<OrderScheduleResponse> {
  return request<OrderScheduleResponse>('/schedule/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

export function deleteOrder(id: string): Promise<void> {
  return request<void>(`/schedule/orders/${id}`, {
    method: 'DELETE',
  });
}
