import type { ScheduleDay } from '@/types/order';

const SCHEDULE_LENGTH = 20;

export function addDays(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function getScheduleEndDate(startDate: string): string {
  return addDays(startDate, SCHEDULE_LENGTH - 1);
}

export function getNextScheduleStartDate(startDate: string): string {
  return addDays(startDate, SCHEDULE_LENGTH);
}

export function formatFullDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function rotateParticipants(participants: string[]): string[] {
  if (participants.length <= 1) {
    return [...participants];
  }

  const last = participants[participants.length - 1];
  return [last, ...participants.slice(0, -1)];
}

export function computeNextParticipantsOrder(schedule: ScheduleDay[]): string[] {
  const firstActiveDay = schedule.find((day) => !day.dayOff);
  if (!firstActiveDay) {
    return [];
  }

  let currentOrder = [...firstActiveDay.participants];

  for (const day of schedule) {
    if (day.dayOff) {
      continue;
    }

    currentOrder = rotateParticipants(currentOrder);
  }

  return currentOrder;
}

export function getDefaultStartDate(sourceStartDate: string | undefined): string {
  if (!sourceStartDate) {
    return getTodayIsoDate();
  }

  return getNextScheduleStartDate(sourceStartDate);
}

export function formatPeriodLabel(startDate: string): string {
  const endDate = getScheduleEndDate(startDate);
  return `Período: ${formatFullDate(startDate)} a ${formatFullDate(endDate)}`;
}
