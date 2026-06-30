import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as bathsApi from '@/lib/api/baths';

import { useDeleteBath } from '../useDeleteBath';

describe('useDeleteBath', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('deletes a bath successfully', async () => {
    const deleteBathMock = vi.spyOn(bathsApi, 'deleteBath').mockResolvedValue(undefined);

    const { result } = renderHook(() => useDeleteBath());

    await act(async () => {
      await result.current.deleteBath('bath-1');
    });

    expect(deleteBathMock).toHaveBeenCalledWith('bath-1');
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('sets error and rethrows when deleteBath fails', async () => {
    vi.spyOn(bathsApi, 'deleteBath').mockRejectedValue(new Error('Delete failed'));

    const { result } = renderHook(() => useDeleteBath());

    await act(async () => {
      await expect(result.current.deleteBath('bath-1')).rejects.toThrow('Delete failed');
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error?.message).toBe('Delete failed');
    });
  });
});
