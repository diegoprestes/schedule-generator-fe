import { formatScheduleDate } from '@/lib/date';
import type { BathDay } from '@/types/bath';

type BathDayCellProps = {
  day: BathDay;
};

export function BathDayCell({ day }: BathDayCellProps) {
  return (
    <div className="print-exact-colors overflow-hidden border border-black bg-white text-black">
      <div className="border-b border-black px-2 py-1 text-center text-sm font-semibold print:px-2 print:py-1.5 print:text-base">
        {formatScheduleDate(day.date)}
      </div>
      <div className="grid grid-cols-2 divide-x divide-black">
        <div className="flex flex-col divide-y divide-black">
          <div className="px-2 py-2 text-center text-sm print:px-2 print:py-1.5 print:text-sm print:leading-tight">
            {day.firstPair[0]}
          </div>
          <div className="px-2 py-2 text-center text-sm print:px-2 print:py-1.5 print:text-sm print:leading-tight">
            {day.firstPair[1]}
          </div>
        </div>
        <div className="flex flex-col divide-y divide-black">
          <div className="px-2 py-2 text-center text-sm print:px-2 print:py-1.5 print:text-sm print:leading-tight">
            {day.secondPair[0]}
          </div>
          <div className="px-2 py-2 text-center text-sm print:px-2 print:py-1.5 print:text-sm print:leading-tight">
            {day.secondPair[1]}
          </div>
        </div>
      </div>
    </div>
  );
}
