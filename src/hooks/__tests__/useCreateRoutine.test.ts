import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as routinesApi from '@/lib/api/routines';
import type { RoutineScheduleResponse } from '@/types/routine';

import { useCreateRoutine } from '../useCreateRoutine';

describe('useCreateRoutine', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('creates a routine and returns the response', async () => {
    const created: RoutineScheduleResponse = {
      id: '1',
      startDate: '2025-01-06',
      tasks: ['Task 1'],
      schedule: [],
    };
    const createRoutineMock = vi.spyOn(routinesApi, 'createRoutine').mockResolvedValue(created);

    const { result } = renderHook(() => useCreateRoutine());

    let response: RoutineScheduleResponse | undefined;

    await act(async () => {
      response = await result.current.createRoutine({
        startDate: '2025-01-06',
        participants: ['A', 'B'],
        tasks: ['Task 1'],
      });
    });

    expect(createRoutineMock).toHaveBeenCalledWith({
      startDate: '2025-01-06',
      participants: ['A', 'B'],
      tasks: ['Task 1'],
    });
    expect(response).toEqual(created);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('sets error and rethrows when createRoutine fails', async () => {
    vi.spyOn(routinesApi, 'createRoutine').mockRejectedValue(new Error('Validation failed'));

    const { result } = renderHook(() => useCreateRoutine());

    await act(async () => {
      await expect(
        result.current.createRoutine({
          startDate: '2025-01-06',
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
