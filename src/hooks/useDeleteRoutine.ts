import { useCallback, useState } from 'react';

import { deleteRoutine } from '@/lib/api/routines';

export function useDeleteRoutine() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const remove = useCallback(async (id: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      await deleteRoutine(id);
    } catch (err) {
      const nextError = err instanceof Error ? err : new Error('Failed to delete routine');
      setError(nextError);
      throw nextError;
    } finally {
      setLoading(false);
    }
  }, []);

  return { deleteRoutine: remove, loading, error };
}
