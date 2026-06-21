export function formatScheduleDate(date: string): string {
  const [, month, day] = date.split('-');
  return `${day}/${month}`;
}

function addDays(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function formatWeekRange(weekStartDate: string): string {
  const weekEndDate = addDays(weekStartDate, 6);
  return `${formatScheduleDate(weekStartDate)} a ${formatScheduleDate(weekEndDate)}`;
}
