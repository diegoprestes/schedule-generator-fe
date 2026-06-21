import type { CreateRoutineBody, RoutineListItem, RoutineScheduleResponse } from '@/types/routine';

import { request } from './client';

export function listRoutines(): Promise<RoutineListItem[]> {
  return request<RoutineListItem[]>('/schedule/routines');
}

export function getRoutine(id: string): Promise<RoutineScheduleResponse> {
  return request<RoutineScheduleResponse>(`/schedule/routines/${id}`);
}

export function createRoutine(body: CreateRoutineBody): Promise<RoutineScheduleResponse> {
  return request<RoutineScheduleResponse>('/schedule/routines', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

export function deleteRoutine(id: string): Promise<void> {
  return request<void>(`/schedule/routines/${id}`, {
    method: 'DELETE',
  });
}
