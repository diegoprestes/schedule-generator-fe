import { useRoutines } from '@/hooks/useRoutines';

import { OrderPageError } from '../order/OrderPageError';
import { RoutinePageEmpty } from './RoutinePageEmpty';
import { RoutinePageLoading } from './RoutinePageLoading';

export function RoutinePage() {
  const { data: routines, loading, error } = useRoutines();
  const routinesList = routines ?? [];

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Rotinas</h1>

      {loading && <RoutinePageLoading />}

      {!loading && error && <OrderPageError message={error.message} />}

      {!loading && !error && routinesList.length === 0 && <RoutinePageEmpty />}

      {!loading && !error && routinesList.length > 0 && (
        <pre className="overflow-x-auto rounded-md border bg-muted/50 p-4 text-sm">
          {JSON.stringify(routinesList, null, 2)}
        </pre>
      )}
    </section>
  );
}
