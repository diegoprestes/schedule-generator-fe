import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as nurseShiftsApi from '@/lib/api/nurseShifts';
import type { NurseShiftScheduleResponse } from '@/types/nurseShift';

import { useNurseShift } from '../useNurseShift';

describe('useNurseShift', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads a nurse shift when id is provided', async () => {
    const detail: NurseShiftScheduleResponse = {
      id: '1',
      startDate: '2025-01-01',
      days: [],
    };
    vi.spyOn(nurseShiftsApi, 'getNurseShift').mockResolvedValue(detail);

    const { result } = renderHook(() => useNurseShift('1'));

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(detail);
    expect(result.current.error).toBeNull();
  });

  it('sets error when getNurseShift fails', async () => {
    vi.spyOn(nurseShiftsApi, 'getNurseShift').mockRejectedValue(new Error('Not found'));

    const { result } = renderHook(() => useNurseShift('1'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error?.message).toBe('Not found');
    expect(result.current.data).toBeUndefined();
  });

  it('resets state when id changes', async () => {
    const first: NurseShiftScheduleResponse = {
      id: '1',
      startDate: '2025-01-01',
      days: [],
    };
    const second: NurseShiftScheduleResponse = {
      id: '2',
      startDate: '2025-02-01',
      days: [],
    };

    const getNurseShiftMock = vi
      .spyOn(nurseShiftsApi, 'getNurseShift')
      .mockResolvedValueOnce(first)
      .mockResolvedValueOnce(second);

    const { result, rerender } = renderHook(({ id }: { id: string }) => useNurseShift(id), {
      initialProps: { id: '1' },
    });

    await waitFor(() => {
      expect(result.current.data).toEqual(first);
    });

    rerender({ id: '2' });

    await waitFor(() => {
      expect(result.current.data).toEqual(second);
    });

    expect(getNurseShiftMock).toHaveBeenCalledTimes(2);
  });

  it('does not fetch when id is undefined', async () => {
    const getNurseShiftMock = vi.spyOn(nurseShiftsApi, 'getNurseShift').mockResolvedValue({
      id: '1',
      startDate: '2025-01-01',
      days: [],
    });

    const { result } = renderHook(() => useNurseShift(undefined));

    expect(result.current.loading).toBe(false);
    expect(getNurseShiftMock).not.toHaveBeenCalled();
  });

  it('refetch reloads the nurse shift', async () => {
    const detail: NurseShiftScheduleResponse = {
      id: '1',
      startDate: '2025-01-01',
      days: [],
    };
    const getNurseShiftMock = vi.spyOn(nurseShiftsApi, 'getNurseShift').mockResolvedValue(detail);

    const { result } = renderHook(() => useNurseShift('1'));

    await waitFor(() => {
      expect(result.current.data).toEqual(detail);
    });

    await act(async () => {
      await result.current.refetch();
    });

    expect(getNurseShiftMock).toHaveBeenCalledTimes(2);
  });
});
