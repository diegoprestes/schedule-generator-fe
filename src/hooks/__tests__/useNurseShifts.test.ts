import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as nurseShiftsApi from '@/lib/api/nurseShifts';
import type { NurseShiftListItem } from '@/types/nurseShift';

import { useNurseShifts } from '../useNurseShifts';

describe('useNurseShifts', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads nurse shifts on mount', async () => {
    const items: NurseShiftListItem[] = [{ id: '1', startDate: '2025-01-01' }];
    vi.spyOn(nurseShiftsApi, 'listNurseShifts').mockResolvedValue(items);

    const { result } = renderHook(() => useNurseShifts());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(items);
    expect(result.current.error).toBeNull();
  });

  it('sets error when listNurseShifts fails', async () => {
    vi.spyOn(nurseShiftsApi, 'listNurseShifts').mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useNurseShifts());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error?.message).toBe('Network error');
    expect(result.current.data).toBeUndefined();
  });

  it('refetch reloads nurse shifts', async () => {
    const listNurseShiftsMock = vi
      .spyOn(nurseShiftsApi, 'listNurseShifts')
      .mockResolvedValueOnce([{ id: '1', startDate: '2025-01-01' }])
      .mockResolvedValueOnce([{ id: '2', startDate: '2025-02-01' }]);

    const { result } = renderHook(() => useNurseShifts());

    await waitFor(() => {
      expect(result.current.data).toEqual([{ id: '1', startDate: '2025-01-01' }]);
    });

    await result.current.refetch();

    await waitFor(() => {
      expect(result.current.data).toEqual([{ id: '2', startDate: '2025-02-01' }]);
    });

    expect(listNurseShiftsMock).toHaveBeenCalledTimes(2);
  });
});
