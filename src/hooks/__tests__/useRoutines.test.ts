import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as routinesApi from '@/lib/api/routines';
import type { RoutineListItem } from '@/types/routine';

import { useRoutines } from '../useRoutines';

describe('useRoutines', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads routines on mount', async () => {
    const items: RoutineListItem[] = [{ id: '1', startDate: '2025-01-06' }];
    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue(items);

    const { result } = renderHook(() => useRoutines());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(items);
    expect(result.current.error).toBeNull();
  });

  it('sets error when listRoutines fails', async () => {
    vi.spyOn(routinesApi, 'listRoutines').mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useRoutines());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error?.message).toBe('Network error');
    expect(result.current.data).toBeUndefined();
  });

  it('refetch reloads routines', async () => {
    const listRoutinesMock = vi
      .spyOn(routinesApi, 'listRoutines')
      .mockResolvedValueOnce([{ id: '1', startDate: '2025-01-06' }])
      .mockResolvedValueOnce([{ id: '2', startDate: '2025-02-03' }]);

    const { result } = renderHook(() => useRoutines());

    await waitFor(() => {
      expect(result.current.data).toEqual([{ id: '1', startDate: '2025-01-06' }]);
    });

    await result.current.refetch();

    await waitFor(() => {
      expect(result.current.data).toEqual([{ id: '2', startDate: '2025-02-03' }]);
    });

    expect(listRoutinesMock).toHaveBeenCalledTimes(2);
  });
});
