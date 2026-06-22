import type { BathDay } from '@/types/bath';

import { BathDayCell } from './BathDayCell';

export const BATH_SCHEDULE_FOOTER_NOTE =
  'OBS: Folguista ficará na escala no dia da folga do funcionário. Se tiver sobrando irá ajudar o funcionário que tiver o maior número de banhos no dia.';

type BathScheduleGridProps = {
  schedule: BathDay[];
};

export function BathScheduleGrid({ schedule }: BathScheduleGridProps) {
  return (
    <div className="bath-schedule-grid mx-auto max-w-2xl space-y-4 print:max-w-none print:space-y-6">
      <div className="grid grid-cols-2 gap-3 print:gap-x-4 print:gap-y-3">
        {schedule.map((day) => (
          <BathDayCell key={day.date} day={day} />
        ))}
      </div>
      <p className="text-sm text-black print:text-base">{BATH_SCHEDULE_FOOTER_NOTE}</p>
    </div>
  );
}
