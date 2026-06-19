import { useOrder } from '@/hooks/useOrder';
import { useOrders } from '@/hooks/useOrders';

import { OrderPageLoading } from './OrderPageLoading';
import { OrderScheduleGrid } from './OrderScheduleGrid';

export function OrderPage() {
  const { data: orders, loading: listLoading, error: listError } = useOrders();
  const latestId = orders?.[0]?.id;
  const { data: order, loading: detailLoading, error: detailError } = useOrder(latestId);

  const isLoading = listLoading || (latestId !== undefined && detailLoading);
  const error = listError ?? detailError;

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Escala de Ordem</h1>

      {isLoading && <OrderPageLoading />}

      {!isLoading && error && (
        <p className="text-destructive text-sm" role="alert">
          {error.message}
        </p>
      )}

      {!isLoading && !error && orders?.length === 0 && (
        <p className="text-muted-foreground text-sm">Nenhuma escala cadastrada.</p>
      )}

      {!isLoading && !error && order?.schedule && <OrderScheduleGrid schedule={order.schedule} />}
    </section>
  );
}
