import { useCallback, useState } from 'react';

import { createNurseShift } from '@/lib/api/nurseShifts';
import type { CreateNurseShiftBody, NurseShiftScheduleResponse } from '@/types/nurseShift';

export function useCreateNurseShift() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const create = useCallback(
    async (body: CreateNurseShiftBody): Promise<NurseShiftScheduleResponse> => {
      setLoading(true);
      setError(null);

      try {
        return await createNurseShift(body);
      } catch (err) {
        const nextError = err instanceof Error ? err : new Error('Failed to create nurse shift');
        setError(nextError);
        throw nextError;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return { createNurseShift: create, loading, error };
}
