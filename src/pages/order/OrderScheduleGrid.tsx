import type { ScheduleDay } from '@/types/order';

import { OrderDayCell } from './OrderDayCell';

type OrderScheduleGridProps = {
  schedule: ScheduleDay[];
};

export function OrderScheduleGrid({ schedule }: OrderScheduleGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-4">
      {schedule.map((day) => (
        <OrderDayCell key={day.date} day={day} />
      ))}
    </div>
  );
}
