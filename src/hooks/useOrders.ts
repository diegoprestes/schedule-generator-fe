import { useCallback, useEffect, useState } from 'react';

import { listOrders } from '@/lib/api/orders';
import type { OrderListItem } from '@/types/order';

export function useOrders() {
  const [data, setData] = useState<OrderListItem[] | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const orders = await listOrders();
      setData(orders);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch orders'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    listOrders()
      .then((orders) => {
        if (active) {
          setData(orders);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err : new Error('Failed to fetch orders'));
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
