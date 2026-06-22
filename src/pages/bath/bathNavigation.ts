import type { BathListItem } from '@/types/bath';

export type BathNavigationState = {
  currentIndex: number;
  canGoBack: boolean;
  canGoForward: boolean;
  isOnCurrentScale: boolean;
  previousBathId: string | undefined;
  nextBathId: string | undefined;
  currentBathId: string | undefined;
};

export function getBathNavigationState(
  baths: BathListItem[],
  selectedId: string | undefined,
): BathNavigationState {
  if (baths.length === 0) {
    return {
      currentIndex: -1,
      canGoBack: false,
      canGoForward: false,
      isOnCurrentScale: true,
      previousBathId: undefined,
      nextBathId: undefined,
      currentBathId: undefined,
    };
  }

  const effectiveSelectedId = selectedId ?? baths[0].id;
  let currentIndex = baths.findIndex((bath) => bath.id === effectiveSelectedId);
  if (currentIndex === -1) {
    currentIndex = 0;
  }

  const currentBathId = baths[0]?.id;

  return {
    currentIndex,
    canGoBack: currentIndex < baths.length - 1,
    canGoForward: currentIndex > 0,
    isOnCurrentScale: currentIndex === 0,
    previousBathId: currentIndex < baths.length - 1 ? baths[currentIndex + 1]?.id : undefined,
    nextBathId: currentIndex > 0 ? baths[currentIndex - 1]?.id : undefined,
    currentBathId,
  };
}
