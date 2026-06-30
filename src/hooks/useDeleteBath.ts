import { useCallback, useState } from 'react';

import { deleteBath } from '@/lib/api/baths';

export function useDeleteBath() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const remove = useCallback(async (id: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      await deleteBath(id);
    } catch (err) {
      const nextError = err instanceof Error ? err : new Error('Failed to delete bath');
      setError(nextError);
      throw nextError;
    } finally {
      setLoading(false);
    }
  }, []);

  return { deleteBath: remove, loading, error };
}
