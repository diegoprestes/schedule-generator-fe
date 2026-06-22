import { useCallback, useEffect, useState } from 'react';

import { listBaths } from '@/lib/api/baths';
import type { BathListItem } from '@/types/bath';

export function useBaths() {
  const [data, setData] = useState<BathListItem[] | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const baths = await listBaths();
      setData(baths);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch baths'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    listBaths()
      .then((baths) => {
        if (active) {
          setData(baths);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err : new Error('Failed to fetch baths'));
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
