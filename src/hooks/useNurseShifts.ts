import { useCallback, useEffect, useState } from 'react';

import { listNurseShifts } from '@/lib/api/nurseShifts';
import type { NurseShiftListItem } from '@/types/nurseShift';

export function useNurseShifts() {
  const [data, setData] = useState<NurseShiftListItem[] | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const items = await listNurseShifts();
      setData(items);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch nurse shifts'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    listNurseShifts()
      .then((items) => {
        if (active) {
          setData(items);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err : new Error('Failed to fetch nurse shifts'));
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
