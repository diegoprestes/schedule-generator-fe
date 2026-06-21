import { useCallback, useEffect, useState } from 'react';

import { listRoutines } from '@/lib/api/routines';
import type { RoutineListItem } from '@/types/routine';

export function useRoutines() {
  const [data, setData] = useState<RoutineListItem[] | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const routines = await listRoutines();
      setData(routines);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch routines'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    listRoutines()
      .then((routines) => {
        if (active) {
          setData(routines);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err : new Error('Failed to fetch routines'));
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
  }, []);

  return { data, loading, error, refetch };
}
