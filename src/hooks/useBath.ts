import { useCallback, useEffect, useState } from 'react';

import { getBath } from '@/lib/api/baths';
import type { BathScheduleResponse } from '@/types/bath';

export function useBath(id: string | undefined) {
  const [data, setData] = useState<BathScheduleResponse | undefined>();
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
      const bath = await getBath(id);
      setData(bath);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch bath'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id === undefined) {
      return;
    }

    let active = true;

    getBath(id)
      .then((bath) => {
        if (active) {
          setData(bath);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err : new Error('Failed to fetch bath'));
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
