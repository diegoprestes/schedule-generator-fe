import { useState } from 'react';

import { useRoutine } from '@/hooks/useRoutine';
import { useRoutines } from '@/hooks/useRoutines';

import { OrderPageError } from '../order/OrderPageError';
import { OrderPageToolbar } from '../order/OrderPageToolbar';
import { CreateRoutineModal } from './CreateRoutineModal';
import { getRoutineNavigationState } from './routineNavigation';
import { RoutinePageEmpty } from './RoutinePageEmpty';
import { RoutinePageLoading } from './RoutinePageLoading';
import { RoutineScheduleGrid } from './RoutineScheduleGrid';

export function RoutinePage() {
  const [selectedRoutineId, setSelectedRoutineId] = useState<string | undefined>();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const { data: routines, loading: listLoading, error: listError, refetch } = useRoutines();
  const routinesList = routines ?? [];
  const navigation = getRoutineNavigationState(routinesList, selectedRoutineId);
  const activeRoutineId =
    navigation.currentIndex >= 0 ? routinesList[navigation.currentIndex]?.id : undefined;
  const { data: routine, loading: detailLoading, error: detailError } = useRoutine(activeRoutineId);

  const isLoading = listLoading || (activeRoutineId !== undefined && detailLoading);
  const error = listError ?? detailError;
  const canPrint = !isLoading && !error && Boolean(routine?.schedule);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 print:block print:space-y-4">
        <div className="print:w-full print:pt-[2cm]">
          <h1 className="text-2xl font-semibold tracking-tight print:text-center print:uppercase">
            Escala de Rotinas
          </h1>
        </div>
        <OrderPageToolbar
          canGoBack={navigation.canGoBack}
          canGoForward={navigation.canGoForward}
          isOnCurrentScale={navigation.isOnCurrentScale}
          onGoBack={() => {
            if (navigation.previousRoutineId) {
              setSelectedRoutineId(navigation.previousRoutineId);
            }
          }}
          onGoForward={() => {
            if (navigation.nextRoutineId) {
              setSelectedRoutineId(navigation.nextRoutineId);
            }
          }}
          onGoToCurrent={() => {
            if (navigation.currentRoutineId) {
              setSelectedRoutineId(navigation.currentRoutineId);
            }
          }}
          showCreateScale={navigation.isOnCurrentScale}
          onCreateScale={() => setCreateModalOpen(true)}
          createScaleDisabled={isLoading || Boolean(error)}
          canPrint={canPrint}
          onPrint={() => window.print()}
          disabled={listLoading || routinesList.length === 0}
        />
      </div>

      <CreateRoutineModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        sourceRoutine={routine}
        onCreated={async (created) => {
          await refetch();
          setSelectedRoutineId(created.id);
          setCreateModalOpen(false);
        }}
      />

      {isLoading && (
        <div className="print:hidden">
          <RoutinePageLoading />
        </div>
      )}

      {!isLoading && error && <OrderPageError message={error.message} />}

      {!isLoading && !error && routinesList.length === 0 && <RoutinePageEmpty />}

      {!isLoading && !error && routine?.schedule && (
        <RoutineScheduleGrid tasks={routine.tasks} schedule={routine.schedule} />
      )}
    </section>
  );
}
