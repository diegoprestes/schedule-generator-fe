export function formatScheduleDate(date: string): string {
  const [, month, day] = date.split('-');
  return `${day}/${month}`;
}
