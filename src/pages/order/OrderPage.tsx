import { useState } from 'react';

import { DeleteScheduleConfirmDialog } from '@/components/DeleteScheduleConfirmDialog';
import { useDeleteOrder } from '@/hooks/useDeleteOrder';
import { useOrder } from '@/hooks/useOrder';
import { useOrders } from '@/hooks/useOrders';

import { CreateOrderModal } from './CreateOrderModal';
import { getOrderNavigationState } from './orderNavigation';
import { OrderPageEmpty } from './OrderPageEmpty';
import { OrderPageError } from './OrderPageError';
import { OrderPageLoading } from './OrderPageLoading';
import { OrderPageToolbar } from './OrderPageToolbar';
import { OrderScheduleGrid } from './OrderScheduleGrid';

export function OrderPage() {
  const [selectedOrderId, setSelectedOrderId] = useState<string | undefined>();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const { data: orders, loading: listLoading, error: listError, refetch } = useOrders();
  const { deleteOrder, loading: deleting, error: deleteError } = useDeleteOrder();
  const ordersList = orders ?? [];
  const navigation = getOrderNavigationState(ordersList, selectedOrderId);
  const activeOrderId =
    navigation.currentIndex >= 0 ? ordersList[navigation.currentIndex]?.id : undefined;
  const { data: order, loading: detailLoading, error: detailError } = useOrder(activeOrderId);

  const isLoading = listLoading || (activeOrderId !== undefined && detailLoading);
  const error = listError ?? detailError;
  const canPrint = !isLoading && !error && Boolean(order?.schedule);

  async function handleConfirmDelete() {
    if (!activeOrderId) {
      return;
    }

    const deletedIndex = navigation.currentIndex;

    try {
      await deleteOrder(activeOrderId);
      const remaining = ordersList.filter((o) => o.id !== activeOrderId);
      if (remaining.length === 0) {
        setSelectedOrderId(undefined);
      } else {
        const nextIndex = Math.min(deletedIndex, remaining.length - 1);
        setSelectedOrderId(remaining[nextIndex].id);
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
            Escala de Ordem
          </h1>
        </div>
        <OrderPageToolbar
          canGoBack={navigation.canGoBack}
          canGoForward={navigation.canGoForward}
          isOnCurrentScale={navigation.isOnCurrentScale}
          onGoBack={() => {
            if (navigation.previousOrderId) {
              setSelectedOrderId(navigation.previousOrderId);
            }
          }}
          onGoForward={() => {
            if (navigation.nextOrderId) {
              setSelectedOrderId(navigation.nextOrderId);
            }
          }}
          onGoToCurrent={() => {
            if (navigation.currentOrderId) {
              setSelectedOrderId(navigation.currentOrderId);
            }
          }}
          showCreateScale={navigation.isOnCurrentScale}
          onCreateScale={() => setCreateModalOpen(true)}
          createScaleDisabled={isLoading || Boolean(error)}
          canPrint={canPrint}
          onPrint={() => window.print()}
          disabled={listLoading || ordersList.length === 0}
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

      <CreateOrderModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        sourceOrder={order}
        onCreated={async (created) => {
          await refetch();
          setSelectedOrderId(created.id);
          setCreateModalOpen(false);
        }}
      />

      {isLoading && (
        <div className="print:hidden">
          <OrderPageLoading />
        </div>
      )}

      {!isLoading && error && <OrderPageError message={error.message} />}

      {!isLoading && !error && ordersList.length === 0 && <OrderPageEmpty />}

      {!isLoading && !error && order?.schedule && <OrderScheduleGrid schedule={order.schedule} />}
    </section>
  );
}
