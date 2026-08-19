import { useCallback, useState } from 'react';

import { deleteNurseShift } from '@/lib/api/nurseShifts';

export function useDeleteNurseShift() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const remove = useCallback(async (id: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      await deleteNurseShift(id);
    } catch (err) {
      const nextError = err instanceof Error ? err : new Error('Failed to delete nurse shift');
      setError(nextError);
      throw nextError;
    } finally {
      setLoading(false);
    }
  }, []);

  return { deleteNurseShift: remove, loading, error };
}
