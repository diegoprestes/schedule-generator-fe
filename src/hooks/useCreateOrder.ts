import { useCallback, useState } from 'react';

import { createOrder } from '@/lib/api/orders';
import type { CreateOrderBody, OrderScheduleResponse } from '@/types/order';

export function useCreateOrder() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const create = useCallback(async (body: CreateOrderBody): Promise<OrderScheduleResponse> => {
    setLoading(true);
    setError(null);

    try {
      return await createOrder(body);
    } catch (err) {
      const nextError = err instanceof Error ? err : new Error('Failed to create order');
      setError(nextError);
      throw nextError;
    } finally {
      setLoading(false);
    }
  }, []);

  return { createOrder: create, loading, error };
}
