import type { ApiErrorResponse, ApiSuccessResponse } from '@/types/api';

const DEFAULT_API_BASE_URL = 'http://localhost:3000';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getApiBaseUrl(): string {
  return import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;
}

function buildUrl(path: string): string {
  const baseUrl = getApiBaseUrl().replace(/\/$/, '');
  return `${baseUrl}${path}`;
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(buildUrl(path), init);

  if (response.status === 204) {
    return undefined as T;
  }

  const body = (await response.json()) as ApiSuccessResponse<T> | ApiErrorResponse;

  if (!response.ok || !('data' in body)) {
    const message = 'error' in body ? body.error : 'Request failed';
    throw new ApiError(response.status, message);
  }

  return body.data;
}
