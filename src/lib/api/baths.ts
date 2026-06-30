import type { CreateBathBody, BathListItem, BathScheduleResponse } from '@/types/bath';

import { request } from './client';

export function listBaths(): Promise<BathListItem[]> {
  return request<BathListItem[]>('/schedule/baths');
}

export function getBath(id: string): Promise<BathScheduleResponse> {
  return request<BathScheduleResponse>(`/schedule/baths/${id}`);
}

export function createBath(body: CreateBathBody): Promise<BathScheduleResponse> {
  return request<BathScheduleResponse>('/schedule/baths', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

export function deleteBath(id: string): Promise<void> {
  return request<void>(`/schedule/baths/${id}`, {
    method: 'DELETE',
  });
}
