import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as nurseShiftsApi from '@/lib/api/nurseShifts';

import { useDeleteNurseShift } from '../useDeleteNurseShift';

describe('useDeleteNurseShift', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('deletes a nurse shift successfully', async () => {
    const deleteNurseShiftMock = vi
      .spyOn(nurseShiftsApi, 'deleteNurseShift')
      .mockResolvedValue(undefined);

    const { result } = renderHook(() => useDeleteNurseShift());

    await act(async () => {
      await result.current.deleteNurseShift('shift-1');
    });

    expect(deleteNurseShiftMock).toHaveBeenCalledWith('shift-1');
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('sets error and rethrows when deleteNurseShift fails', async () => {
    vi.spyOn(nurseShiftsApi, 'deleteNurseShift').mockRejectedValue(new Error('Delete failed'));

    const { result } = renderHook(() => useDeleteNurseShift());

    await act(async () => {
      await expect(result.current.deleteNurseShift('shift-1')).rejects.toThrow('Delete failed');
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error?.message).toBe('Delete failed');
    });
  });
});
