import type { NurseShiftDay } from '@/types/nurseShift';

import { NurseShiftDayCell } from './NurseShiftDayCell';

type NurseShiftScheduleGridProps = {
  days: NurseShiftDay[];
};

export function NurseShiftScheduleGrid({ days }: NurseShiftScheduleGridProps) {
  return (
    <div className="nurse-shift-schedule-grid">
      {days.map((day) => (
        <NurseShiftDayCell key={day.date} day={day} />
      ))}
    </div>
  );
}
