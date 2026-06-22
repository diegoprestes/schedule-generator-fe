import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as bathsApi from '@/lib/api/baths';
import type { BathListItem } from '@/types/bath';

import { useBaths } from '../useBaths';

describe('useBaths', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads baths on mount', async () => {
    const items: BathListItem[] = [{ id: '1', startDate: '2025-01-06' }];
    vi.spyOn(bathsApi, 'listBaths').mockResolvedValue(items);

    const { result } = renderHook(() => useBaths());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(items);
    expect(result.current.error).toBeNull();
  });

  it('sets error when listBaths fails', async () => {
    vi.spyOn(bathsApi, 'listBaths').mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useBaths());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error?.message).toBe('Network error');
    expect(result.current.data).toBeUndefined();
  });

  it('refetch reloads baths', async () => {
    const listBathsMock = vi
      .spyOn(bathsApi, 'listBaths')
      .mockResolvedValueOnce([{ id: '1', startDate: '2025-01-06' }])
      .mockResolvedValueOnce([{ id: '2', startDate: '2025-02-03' }]);

    const { result } = renderHook(() => useBaths());

    await waitFor(() => {
      expect(result.current.data).toEqual([{ id: '1', startDate: '2025-01-06' }]);
    });

    await result.current.refetch();

    await waitFor(() => {
      expect(result.current.data).toEqual([{ id: '2', startDate: '2025-02-03' }]);
    });

    expect(listBathsMock).toHaveBeenCalledTimes(2);
  });
});
