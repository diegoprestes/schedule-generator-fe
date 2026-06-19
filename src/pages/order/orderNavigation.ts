import type { OrderListItem } from '@/types/order';

export type OrderNavigationState = {
  currentIndex: number;
  canGoBack: boolean;
  canGoForward: boolean;
  isOnCurrentScale: boolean;
  previousOrderId: string | undefined;
  nextOrderId: string | undefined;
  currentOrderId: string | undefined;
};

export function getOrderNavigationState(
  orders: OrderListItem[],
  selectedId: string | undefined,
): OrderNavigationState {
  if (orders.length === 0) {
    return {
      currentIndex: -1,
      canGoBack: false,
      canGoForward: false,
      isOnCurrentScale: true,
      previousOrderId: undefined,
      nextOrderId: undefined,
      currentOrderId: undefined,
    };
  }

  const effectiveSelectedId = selectedId ?? orders[0].id;
  let currentIndex = orders.findIndex((order) => order.id === effectiveSelectedId);
  if (currentIndex === -1) {
    currentIndex = 0;
  }

  const currentOrderId = orders[0]?.id;

  return {
    currentIndex,
    canGoBack: currentIndex < orders.length - 1,
    canGoForward: currentIndex > 0,
    isOnCurrentScale: currentIndex === 0,
    previousOrderId: currentIndex < orders.length - 1 ? orders[currentIndex + 1]?.id : undefined,
    nextOrderId: currentIndex > 0 ? orders[currentIndex - 1]?.id : undefined,
    currentOrderId,
  };
}
