import { useCallback, useEffect, useState } from 'react';

import { getNurseShift } from '@/lib/api/nurseShifts';
import type { NurseShiftScheduleResponse } from '@/types/nurseShift';

export function useNurseShift(id: string | undefined) {
  const [data, setData] = useState<NurseShiftScheduleResponse | undefined>();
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
      const nurseShift = await getNurseShift(id);
      setData(nurseShift);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch nurse shift'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id === undefined) {
      return;
    }

    let active = true;

    getNurseShift(id)
      .then((nurseShift) => {
        if (active) {
          setData(nurseShift);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err : new Error('Failed to fetch nurse shift'));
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
