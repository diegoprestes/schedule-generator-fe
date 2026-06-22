import type { BathDay } from '@/types/bath';

const SCHEDULE_LENGTH = 12;

export function addDays(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function getScheduleEndDate(startDate: string, daysOff: string[] = []): string {
  const daysOffSet = new Set(daysOff);
  let calendarDate = startDate;
  let activeCount = 0;

  while (activeCount < SCHEDULE_LENGTH) {
    if (daysOffSet.has(calendarDate)) {
      calendarDate = addDays(calendarDate, 1);
      continue;
    }

    activeCount++;
    if (activeCount < SCHEDULE_LENGTH) {
      calendarDate = addDays(calendarDate, 1);
    }
  }

  return calendarDate;
}

export function getNextScheduleStartDate(startDate: string, daysOff: string[] = []): string {
  return addDays(getScheduleEndDate(startDate, daysOff), 1);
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

export function computeNextParticipantsOrder(schedule: BathDay[]): string[] {
  if (schedule.length === 0) {
    return [];
  }

  const lastDay = schedule[schedule.length - 1];
  return rotateParticipants([...lastDay.firstPair, ...lastDay.secondPair]);
}

export function getDefaultStartDate(sourceStartDate: string | undefined): string {
  if (!sourceStartDate) {
    return getTodayIsoDate();
  }

  return getNextScheduleStartDate(sourceStartDate);
}

export function formatPeriodLabel(startDate: string, daysOff: string[] = []): string {
  const endDate = getScheduleEndDate(startDate, daysOff);
  return `Período: ${formatFullDate(startDate)} a ${formatFullDate(endDate)}`;
}
