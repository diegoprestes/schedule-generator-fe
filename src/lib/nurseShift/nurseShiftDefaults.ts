import type { NurseShiftDay } from '@/types/nurseShift';

const WORKED_DAYS_COUNT = 10;
const DAY_SPACING = 2;

export function addDays(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function getScheduleEndDate(startDate: string): string {
  return addDays(startDate, (WORKED_DAYS_COUNT - 1) * DAY_SPACING);
}

export function getNextScheduleStartDate(startDate: string): string {
  return addDays(getScheduleEndDate(startDate), DAY_SPACING);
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

export function getDefaultStartDate(
  sourceSchedule: NurseShiftDay[] | undefined,
  sourceStartDate?: string,
): string {
  if (sourceSchedule?.length) {
    const lastDate = sourceSchedule[sourceSchedule.length - 1].date;
    return addDays(lastDate, DAY_SPACING);
  }

  if (sourceStartDate) {
    return getNextScheduleStartDate(sourceStartDate);
  }

  return getTodayIsoDate();
}

export function formatPeriodLabel(startDate: string): string {
  const endDate = getScheduleEndDate(startDate);
  return `Período: ${formatFullDate(startDate)} a ${formatFullDate(endDate)}`;
}
