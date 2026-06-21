import { useCallback, useEffect, useState } from 'react';

import { getRoutine } from '@/lib/api/routines';
import type { RoutineScheduleResponse } from '@/types/routine';

export function useRoutine(id: string | undefined) {
  const [data, setData] = useState<RoutineScheduleResponse | undefined>();
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState<Error | null>(null);
  const [prevId, setPrevId] = useState(id);

  if (id !== prevId) {
    setPrevId(id);
    setData(undefined);
    setLoading(Boolean(id));
    setError(null);
  }

  const refetch = useCallback(async () => {
    if (id === undefined) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const routine = await getRoutine(id);
      setData(routine);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch routine'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id === undefined) {
      return;
    }

    let active = true;

    getRoutine(id)
      .then((routine) => {
        if (active) {
          setData(routine);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err : new Error('Failed to fetch routine'));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  return { data, loading, error, refetch };
}
