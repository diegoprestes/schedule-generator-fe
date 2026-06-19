import { useCallback, useState } from 'react';

import { deleteOrder } from '@/lib/api/orders';

export function useDeleteOrder() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const remove = useCallback(async (id: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      await deleteOrder(id);
    } catch (err) {
      const nextError = err instanceof Error ? err : new Error('Failed to delete order');
      setError(nextError);
      throw nextError;
    } finally {
      setLoading(false);
    }
  }, []);

  return { deleteOrder: remove, loading, error };
}
