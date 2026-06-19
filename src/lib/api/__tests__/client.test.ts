import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError, getApiBaseUrl, request } from '../client';

describe('client', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:3000');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  describe('getApiBaseUrl', () => {
    it('returns VITE_API_BASE_URL from env', () => {
      expect(getApiBaseUrl()).toBe('http://localhost:3000');
    });

    it('falls back to http://localhost:3000 when env is unset', () => {
      vi.unstubAllEnvs();
      expect(getApiBaseUrl()).toBe('http://localhost:3000');
    });
  });

  describe('request', () => {
    it('returns unwrapped data on success', async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ data: [{ id: '1', startDate: '2025-01-01' }] }),
      });
      vi.stubGlobal('fetch', fetchMock);

      const result = await request('/schedule/orders');

      expect(fetchMock).toHaveBeenCalledWith('http://localhost:3000/schedule/orders', undefined);
      expect(result).toEqual([{ id: '1', startDate: '2025-01-01' }]);
    });

    it('strips trailing slash from base URL', async () => {
      vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:3000/');
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ data: [] }),
      });
      vi.stubGlobal('fetch', fetchMock);

      await request('/schedule/orders');

      expect(fetchMock).toHaveBeenCalledWith('http://localhost:3000/schedule/orders', undefined);
    });

    it('returns undefined for 204 responses', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: true,
          status: 204,
        }),
      );

      const result = await request<void>('/schedule/orders/1', { method: 'DELETE' });

      expect(result).toBeUndefined();
    });

    it('throws ApiError with message from error envelope', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: false,
          status: 404,
          json: async () => ({ error: 'Not found' }),
        }),
      );

      await expect(request('/schedule/orders/missing')).rejects.toEqual(
        new ApiError(404, 'Not found'),
      );
    });
  });
});
