import type {
  CreateNurseShiftBody,
  NurseShiftListItem,
  NurseShiftScheduleResponse,
} from '@/types/nurseShift';

import { request } from './client';

export function listNurseShifts(): Promise<NurseShiftListItem[]> {
  return request<NurseShiftListItem[]>('/schedule/nurse-shift');
}

export function getNurseShift(id: string): Promise<NurseShiftScheduleResponse> {
  return request<NurseShiftScheduleResponse>(`/schedule/nurse-shift/${id}`);
}

export function createNurseShift(body: CreateNurseShiftBody): Promise<NurseShiftScheduleResponse> {
  return request<NurseShiftScheduleResponse>('/schedule/nurse-shift', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

export function deleteNurseShift(id: string): Promise<void> {
  return request<void>(`/schedule/nurse-shift/${id}`, {
    method: 'DELETE',
  });
}
