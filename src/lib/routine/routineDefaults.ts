import { addDays, formatFullDate, getTodayIsoDate } from '@/lib/order/orderDefaults';
import type { RoutineWeek } from '@/types/routine';

const SCHEDULE_LENGTH = 4;
const WEEK_LENGTH = 7;

export function getScheduleEndDate(startDate: string): string {
  return addDays(startDate, (SCHEDULE_LENGTH - 1) * WEEK_LENGTH);
}

export function getNextScheduleStartDate(startDate: string): string {
  return addDays(startDate, SCHEDULE_LENGTH * WEEK_LENGTH);
}

export function getMondayOnOrBefore(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const dayOfWeek = date.getUTCDay();
  const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  return addDays(dateStr, -daysFromMonday);
}

export function isMonday(dateStr: string): boolean {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCDay() === 1;
}

export function getDefaultStartDate(sourceStartDate: string | undefined): string {
  if (!sourceStartDate) {
    return getMondayOnOrBefore(getTodayIsoDate());
  }

  return getNextScheduleStartDate(sourceStartDate);
}

export function formatPeriodLabel(startDate: string): string {
  const endDate = getScheduleEndDate(startDate);
  return `Período: ${formatFullDate(startDate)} a ${formatFullDate(endDate)}`;
}

export function rotateParticipants(participants: string[]): string[] {
  if (participants.length <= 1) {
    return [...participants];
  }

  const [first, ...rest] = participants;
  return [...rest, first];
}

export function computeNextParticipantsOrder(schedule: RoutineWeek[]): string[] {
  if (schedule.length === 0) {
    return [];
  }

  let currentOrder = [...schedule[0].participants];

  for (let index = 0; index < schedule.length; index++) {
    currentOrder = rotateParticipants(currentOrder);
  }

  return currentOrder;
}
