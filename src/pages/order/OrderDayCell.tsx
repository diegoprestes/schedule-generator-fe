import { formatScheduleDate } from '@/lib/date';
import type { ScheduleDay } from '@/types/order';

type OrderDayCellProps = {
  day: ScheduleDay;
};

export function OrderDayCell({ day }: OrderDayCellProps) {
  return (
    <div className="overflow-hidden rounded border border-blue-600 bg-white text-blue-700">
      <div className="border-b border-blue-600 px-2 py-1 text-center text-sm font-semibold">
        {formatScheduleDate(day.date)}
      </div>
      {day.dayOff ? (
        <div className="flex min-h-24 items-center justify-center px-2 py-3 text-sm font-medium">
          TARDE
        </div>
      ) : (
        <ul className="space-y-0.5 px-2 py-2 text-sm">
          {day.participants.map((name, index) => (
            <li key={`${day.date}-${index}`}>
              {index + 1}: {name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
