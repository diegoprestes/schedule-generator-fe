import { afterEach, describe, expect, it, vi } from 'vitest';

import type { CreateRoutineBody, RoutineScheduleResponse } from '@/types/routine';

import * as client from '../client';
import { createRoutine, deleteRoutine, getRoutine, listRoutines } from '../routines';

describe('routines api', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('listRoutines calls GET /schedule/routines', async () => {
    const requestMock = vi.spyOn(client, 'request').mockResolvedValue([]);

    await listRoutines();

    expect(requestMock).toHaveBeenCalledWith('/schedule/routines');
  });

  it('getRoutine calls GET /schedule/routines/:id', async () => {
    const requestMock = vi
      .spyOn(client, 'request')
      .mockResolvedValue({} as RoutineScheduleResponse);

    await getRoutine('abc');

    expect(requestMock).toHaveBeenCalledWith('/schedule/routines/abc');
  });

  it('createRoutine calls POST /schedule/routines with JSON body', async () => {
    const body: CreateRoutineBody = {
      startDate: '2025-01-06',
      participants: ['A', 'B'],
      tasks: ['Task 1'],
    };
    const requestMock = vi
      .spyOn(client, 'request')
      .mockResolvedValue({} as RoutineScheduleResponse);

    await createRoutine(body);

    expect(requestMock).toHaveBeenCalledWith('/schedule/routines', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
  });

  it('deleteRoutine calls DELETE /schedule/routines/:id', async () => {
    const requestMock = vi.spyOn(client, 'request').mockResolvedValue(undefined);

    await deleteRoutine('abc');

    expect(requestMock).toHaveBeenCalledWith('/schedule/routines/abc', {
      method: 'DELETE',
    });
  });
});
