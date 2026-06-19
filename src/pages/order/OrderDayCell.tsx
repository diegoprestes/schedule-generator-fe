import { formatScheduleDate } from '@/lib/date';
import type { ScheduleDay } from '@/types/order';

type OrderDayCellProps = {
  day: ScheduleDay;
};

export function OrderDayCell({ day }: OrderDayCellProps) {
  return (
    <div className="print-exact-colors overflow-hidden rounded border border-black bg-white text-black">
      <div className="border-b border-black px-2 py-1 text-center text-sm font-semibold print:px-3 print:py-2 print:text-base">
        {formatScheduleDate(day.date)}
      </div>
      {day.dayOff ? (
        <div className="flex min-h-24 items-center justify-center px-2 py-3 text-sm font-medium print:min-h-28 print:px-3 print:py-4 print:text-base">
          TARDE
        </div>
      ) : (
        <ul className="space-y-0.5 px-2 py-2 text-sm print:space-y-1.5 print:px-3 print:py-3 print:text-base">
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
