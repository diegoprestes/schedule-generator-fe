import { formatScheduleDate } from '@/lib/date';
import type { NurseShiftDay } from '@/types/nurseShift';

type NurseShiftDayCellProps = {
  day: NurseShiftDay;
};

export function NurseShiftDayCell({ day }: NurseShiftDayCellProps) {
  return (
    <div className="print-exact-colors overflow-hidden rounded border border-black bg-white text-black">
      <div className="border-b border-black px-2 py-1 text-center text-sm font-semibold print:px-3 print:py-2 print:text-base">
        {formatScheduleDate(day.date)}
      </div>
      <ul className="space-y-0.5 px-2 py-2 text-sm print:space-y-1.5 print:px-3 print:py-3 print:text-base">
        {day.people.map((person) => (
          <li key={`${day.date}-${person.name}`} className="text-center">
            {person.name} — {person.shiftTime}
          </li>
        ))}
      </ul>
    </div>
  );
}
