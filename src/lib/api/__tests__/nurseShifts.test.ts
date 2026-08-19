import { afterEach, describe, expect, it, vi } from 'vitest';

import type { CreateNurseShiftBody, NurseShiftScheduleResponse } from '@/types/nurseShift';

import * as client from '../client';
import { createNurseShift, deleteNurseShift, getNurseShift, listNurseShifts } from '../nurseShifts';

describe('nurseShifts api', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('listNurseShifts calls GET /schedule/nurse-shift', async () => {
    const requestMock = vi.spyOn(client, 'request').mockResolvedValue([]);

    await listNurseShifts();

    expect(requestMock).toHaveBeenCalledWith('/schedule/nurse-shift');
  });

  it('getNurseShift calls GET /schedule/nurse-shift/:id', async () => {
    const requestMock = vi
      .spyOn(client, 'request')
      .mockResolvedValue({} as NurseShiftScheduleResponse);

    await getNurseShift('abc');

    expect(requestMock).toHaveBeenCalledWith('/schedule/nurse-shift/abc');
  });

  it('createNurseShift calls POST /schedule/nurse-shift with JSON body', async () => {
    const body: CreateNurseShiftBody = {
      startDate: '2025-01-01',
      assignments: [
        { name: 'Ana', shiftTime: '08:00' },
        { name: 'Bruno', shiftTime: '16:00' },
      ],
    };
    const requestMock = vi
      .spyOn(client, 'request')
      .mockResolvedValue({} as NurseShiftScheduleResponse);

    await createNurseShift(body);

    expect(requestMock).toHaveBeenCalledWith('/schedule/nurse-shift', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
  });

  it('deleteNurseShift calls DELETE /schedule/nurse-shift/:id', async () => {
    const requestMock = vi.spyOn(client, 'request').mockResolvedValue(undefined);

    await deleteNurseShift('abc');

    expect(requestMock).toHaveBeenCalledWith('/schedule/nurse-shift/abc', {
      method: 'DELETE',
    });
  });
});
