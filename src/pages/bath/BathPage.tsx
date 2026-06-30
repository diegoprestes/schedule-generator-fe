import { useState } from 'react';

import { DeleteScheduleConfirmDialog } from '@/components/DeleteScheduleConfirmDialog';
import { useBath } from '@/hooks/useBath';
import { useBaths } from '@/hooks/useBaths';
import { useDeleteBath } from '@/hooks/useDeleteBath';
import { OrderPageError } from '@/pages/order/OrderPageError';
import { OrderPageToolbar } from '@/pages/order/OrderPageToolbar';

import { BathPageEmpty } from './BathPageEmpty';
import { BathPageLoading } from './BathPageLoading';
import { BathScheduleGrid } from './BathScheduleGrid';
import { CreateBathModal } from './CreateBathModal';
import { getBathNavigationState } from './bathNavigation';

export function BathPage() {
  const [selectedBathId, setSelectedBathId] = useState<string | undefined>();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const { data: baths, loading: listLoading, error: listError, refetch } = useBaths();
  const { deleteBath, loading: deleting, error: deleteError } = useDeleteBath();
  const bathsList = baths ?? [];
  const navigation = getBathNavigationState(bathsList, selectedBathId);
  const activeBathId =
    navigation.currentIndex >= 0 ? bathsList[navigation.currentIndex]?.id : undefined;
  const { data: bath, loading: detailLoading, error: detailError } = useBath(activeBathId);

  const isLoading = listLoading || (activeBathId !== undefined && detailLoading);
  const error = listError ?? detailError;
  const canPrint = !isLoading && !error && Boolean(bath?.schedule);

  async function handleConfirmDelete() {
    if (!activeBathId) {
      return;
    }

    const deletedIndex = navigation.currentIndex;

    try {
      await deleteBath(activeBathId);
      const remaining = bathsList.filter((b) => b.id !== activeBathId);
      if (remaining.length === 0) {
        setSelectedBathId(undefined);
      } else {
        const nextIndex = Math.min(deletedIndex, remaining.length - 1);
        setSelectedBathId(remaining[nextIndex].id);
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
          <h1 className="text-2xl font-semibold tracking-tight print:text-center print:uppercase">
            Escala de Banhos
          </h1>
        </div>
        <OrderPageToolbar
          canGoBack={navigation.canGoBack}
          canGoForward={navigation.canGoForward}
          isOnCurrentScale={navigation.isOnCurrentScale}
          onGoBack={() => {
            if (navigation.previousBathId) {
              setSelectedBathId(navigation.previousBathId);
            }
          }}
          onGoForward={() => {
            if (navigation.nextBathId) {
              setSelectedBathId(navigation.nextBathId);
            }
          }}
          onGoToCurrent={() => {
            if (navigation.currentBathId) {
              setSelectedBathId(navigation.currentBathId);
            }
          }}
          showCreateScale={navigation.isOnCurrentScale}
          onCreateScale={() => setCreateModalOpen(true)}
          createScaleDisabled={isLoading || Boolean(error)}
          canPrint={canPrint}
          onPrint={() => window.print()}
          disabled={listLoading || bathsList.length === 0}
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

      <CreateBathModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        sourceBath={bath}
        onCreated={async (created) => {
          await refetch();
          setSelectedBathId(created.id);
          setCreateModalOpen(false);
        }}
      />

      {isLoading && (
        <div className="print:hidden">
          <BathPageLoading />
        </div>
      )}

      {!isLoading && error && <OrderPageError message={error.message} />}

      {!isLoading && !error && bathsList.length === 0 && <BathPageEmpty />}

      {!isLoading && !error && bath?.schedule && <BathScheduleGrid schedule={bath.schedule} />}
    </section>
  );
}
