import type { NurseShiftListItem } from '@/types/nurseShift';

export type NurseShiftNavigationState = {
  currentIndex: number;
  canGoBack: boolean;
  canGoForward: boolean;
  isOnCurrentScale: boolean;
  previousNurseShiftId: string | undefined;
  nextNurseShiftId: string | undefined;
  currentNurseShiftId: string | undefined;
};

export function getNurseShiftNavigationState(
  items: NurseShiftListItem[],
  selectedId: string | undefined,
): NurseShiftNavigationState {
  if (items.length === 0) {
    return {
      currentIndex: -1,
      canGoBack: false,
      canGoForward: false,
      isOnCurrentScale: true,
      previousNurseShiftId: undefined,
      nextNurseShiftId: undefined,
      currentNurseShiftId: undefined,
    };
  }

  const effectiveSelectedId = selectedId ?? items[0].id;
  let currentIndex = items.findIndex((item) => item.id === effectiveSelectedId);
  if (currentIndex === -1) {
    currentIndex = 0;
  }

  const currentNurseShiftId = items[0]?.id;

  return {
    currentIndex,
    canGoBack: currentIndex < items.length - 1,
    canGoForward: currentIndex > 0,
    isOnCurrentScale: currentIndex === 0,
    previousNurseShiftId: currentIndex < items.length - 1 ? items[currentIndex + 1]?.id : undefined,
    nextNurseShiftId: currentIndex > 0 ? items[currentIndex - 1]?.id : undefined,
    currentNurseShiftId,
  };
}
