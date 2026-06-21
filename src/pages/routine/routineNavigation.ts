import type { RoutineListItem } from '@/types/routine';

export type RoutineNavigationState = {
  currentIndex: number;
  canGoBack: boolean;
  canGoForward: boolean;
  isOnCurrentScale: boolean;
  previousRoutineId: string | undefined;
  nextRoutineId: string | undefined;
  currentRoutineId: string | undefined;
};

export function getRoutineNavigationState(
  routines: RoutineListItem[],
  selectedId: string | undefined,
): RoutineNavigationState {
  if (routines.length === 0) {
    return {
      currentIndex: -1,
      canGoBack: false,
      canGoForward: false,
      isOnCurrentScale: true,
      previousRoutineId: undefined,
      nextRoutineId: undefined,
      currentRoutineId: undefined,
    };
  }

  const effectiveSelectedId = selectedId ?? routines[0].id;
  let currentIndex = routines.findIndex((routine) => routine.id === effectiveSelectedId);
  if (currentIndex === -1) {
    currentIndex = 0;
  }

  const currentRoutineId = routines[0]?.id;

  return {
    currentIndex,
    canGoBack: currentIndex < routines.length - 1,
    canGoForward: currentIndex > 0,
    isOnCurrentScale: currentIndex === 0,
    previousRoutineId:
      currentIndex < routines.length - 1 ? routines[currentIndex + 1]?.id : undefined,
    nextRoutineId: currentIndex > 0 ? routines[currentIndex - 1]?.id : undefined,
    currentRoutineId,
  };
}
