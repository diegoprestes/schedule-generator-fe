import { useState } from 'react';

import { DeleteScheduleConfirmDialog } from '@/components/DeleteScheduleConfirmDialog';
import { useDeleteNurseShift } from '@/hooks/useDeleteNurseShift';
import { useNurseShift } from '@/hooks/useNurseShift';
import { useNurseShifts } from '@/hooks/useNurseShifts';

import { CreateNurseShiftModal } from './CreateNurseShiftModal';
import { getNurseShiftNavigationState } from './nurseShiftNavigation';
import { NurseShiftPageEmpty } from './NurseShiftPageEmpty';
import { NurseShiftPageLoading } from './NurseShiftPageLoading';
import { NurseShiftScheduleGrid } from './NurseShiftScheduleGrid';
import { OrderPageError } from '../order/OrderPageError';
import { OrderPageToolbar } from '../order/OrderPageToolbar';

export function NurseShiftPage() {
  const [selectedNurseShiftId, setSelectedNurseShiftId] = useState<string | undefined>();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const { data: nurseShifts, loading: listLoading, error: listError, refetch } = useNurseShifts();
  const { deleteNurseShift, loading: deleting, error: deleteError } = useDeleteNurseShift();
  const itemsList = nurseShifts ?? [];
  const navigation = getNurseShiftNavigationState(itemsList, selectedNurseShiftId);
  const activeNurseShiftId =
    navigation.currentIndex >= 0 ? itemsList[navigation.currentIndex]?.id : undefined;
  const {
    data: nurseShift,
    loading: detailLoading,
    error: detailError,
  } = useNurseShift(activeNurseShiftId);

  const isLoading = listLoading || (activeNurseShiftId !== undefined && detailLoading);
  const error = listError ?? detailError;
  const canPrint = !isLoading && !error && Boolean(nurseShift?.days);

  async function handleConfirmDelete() {
    if (!activeNurseShiftId) {
      return;
    }

    const deletedIndex = navigation.currentIndex;

    try {
      await deleteNurseShift(activeNurseShiftId);
      const remaining = itemsList.filter((item) => item.id !== activeNurseShiftId);
      if (remaining.length === 0) {
        setSelectedNurseShiftId(undefined);
      } else {
        const nextIndex = Math.min(deletedIndex, remaining.length - 1);
        setSelectedNurseShiftId(remaining[nextIndex].id);
      }
      await refetch();
      setDeleteModalOpen(false);
    } catch {
      // deleteError is set by the hook; modal stays open
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 print:block print:space-y-4">
        <div className="print:w-full print:pt-[2cm]">
          <h1 className="text-2xl font-semibold tracking-tight print:text-center">
            Escala de Intervalos dos Enfermeiros
          </h1>
        </div>
        <OrderPageToolbar
          canGoBack={navigation.canGoBack}
          canGoForward={navigation.canGoForward}
          isOnCurrentScale={navigation.isOnCurrentScale}
          onGoBack={() => {
            if (navigation.previousNurseShiftId) {
              setSelectedNurseShiftId(navigation.previousNurseShiftId);
            }
          }}
          onGoForward={() => {
            if (navigation.nextNurseShiftId) {
              setSelectedNurseShiftId(navigation.nextNurseShiftId);
            }
          }}
          onGoToCurrent={() => {
            if (navigation.currentNurseShiftId) {
              setSelectedNurseShiftId(navigation.currentNurseShiftId);
            }
          }}
          showCreateScale={navigation.isOnCurrentScale}
          onCreateScale={() => setCreateModalOpen(true)}
          createScaleDisabled={isLoading || Boolean(error)}
          canPrint={canPrint}
          onPrint={() => window.print()}
          disabled={listLoading || itemsList.length === 0}
          onDeleteScale={() => setDeleteModalOpen(true)}
          deleteScaleDisabled={isLoading || Boolean(error) || deleting}
        />
      </div>

      <DeleteScheduleConfirmDialog
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        loading={deleting}
        error={deleteError?.message}
        onConfirm={handleConfirmDelete}
      />

      <CreateNurseShiftModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        sourceSchedule={nurseShift}
        onCreated={async (created) => {
          await refetch();
          setSelectedNurseShiftId(created.id);
          setCreateModalOpen(false);
        }}
      />

      {isLoading && (
        <div className="print:hidden">
          <NurseShiftPageLoading />
        </div>
      )}

      {!isLoading && error && <OrderPageError message={error.message} />}

      {!isLoading && !error && itemsList.length === 0 && <NurseShiftPageEmpty />}

      {!isLoading && !error && nurseShift?.days && (
        <NurseShiftScheduleGrid days={nurseShift.days} />
      )}
    </section>
  );
}
