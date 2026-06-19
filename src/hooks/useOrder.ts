import { useCallback, useEffect, useState } from 'react';

import { getOrder } from '@/lib/api/orders';
import type { OrderScheduleResponse } from '@/types/order';

export function useOrder(id: string | undefined) {
  const [data, setData] = useState<OrderScheduleResponse | undefined>();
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
      const order = await getOrder(id);
      setData(order);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch order'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id === undefined) {
      return;
    }

    let active = true;

    getOrder(id)
      .then((order) => {
        if (active) {
          setData(order);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err : new Error('Failed to fetch order'));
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
