import { useCallback, useState } from 'react';

import { createRoutine } from '@/lib/api/routines';
import type { CreateRoutineBody, RoutineScheduleResponse } from '@/types/routine';

export function useCreateRoutine() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const create = useCallback(async (body: CreateRoutineBody): Promise<RoutineScheduleResponse> => {
    setLoading(true);
    setError(null);

    try {
      return await createRoutine(body);
    } catch (err) {
      const nextError = err instanceof Error ? err : new Error('Failed to create routine');
      setError(nextError);
      throw nextError;
    } finally {
      setLoading(false);
    }
  }, []);

  return { createRoutine: create, loading, error };
}
