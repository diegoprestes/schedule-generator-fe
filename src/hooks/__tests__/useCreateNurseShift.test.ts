import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as nurseShiftsApi from '@/lib/api/nurseShifts';
import type { NurseShiftScheduleResponse } from '@/types/nurseShift';

import { useCreateNurseShift } from '../useCreateNurseShift';

describe('useCreateNurseShift', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('creates a nurse shift and returns the response', async () => {
    const created: NurseShiftScheduleResponse = {
      id: '1',
      startDate: '2025-01-01',
      days: [],
    };
    const createNurseShiftMock = vi
      .spyOn(nurseShiftsApi, 'createNurseShift')
      .mockResolvedValue(created);

    const { result } = renderHook(() => useCreateNurseShift());

    let response: NurseShiftScheduleResponse | undefined;

    await act(async () => {
      response = await result.current.createNurseShift({
        startDate: '2025-01-01',
        assignments: [{ name: 'Ana', shiftTime: '08:00' }],
      });
    });

    expect(createNurseShiftMock).toHaveBeenCalledWith({
      startDate: '2025-01-01',
      assignments: [{ name: 'Ana', shiftTime: '08:00' }],
    });
    expect(response).toEqual(created);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('sets error and rethrows when createNurseShift fails', async () => {
    vi.spyOn(nurseShiftsApi, 'createNurseShift').mockRejectedValue(new Error('Validation failed'));

    const { result } = renderHook(() => useCreateNurseShift());

    await act(async () => {
      await expect(
        result.current.createNurseShift({
          startDate: '2025-01-01',
          assignments: [{ name: 'Ana', shiftTime: '08:00' }],
        }),
      ).rejects.toThrow('Validation failed');
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error?.message).toBe('Validation failed');
    });
  });
});
