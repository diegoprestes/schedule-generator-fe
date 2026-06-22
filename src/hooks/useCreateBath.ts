import { useCallback, useState } from 'react';

import { createBath } from '@/lib/api/baths';
import type { CreateBathBody, BathScheduleResponse } from '@/types/bath';

export function useCreateBath() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const create = useCallback(async (body: CreateBathBody): Promise<BathScheduleResponse> => {
    setLoading(true);
    setError(null);

    try {
      return await createBath(body);
    } catch (err) {
      const nextError = err instanceof Error ? err : new Error('Failed to create bath');
      setError(nextError);
      throw nextError;
    } finally {
      setLoading(false);
    }
  }, []);

  return { createBath: create, loading, error };
}
