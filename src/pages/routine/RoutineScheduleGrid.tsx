import { formatWeekRange } from '@/lib/date';
import type { RoutineWeek } from '@/types/routine';

type RoutineWeekTableProps = {
  week: RoutineWeek;
  tasks: string[];
};

function RoutineWeekTable({ week, tasks }: RoutineWeekTableProps) {
  const extraParticipants = week.participants.slice(tasks.length);

  return (
    <table className="routine-schedule-table print-exact-colors w-full border-collapse border border-black bg-white text-black">
      <thead>
        <tr>
          <th colSpan={2} className="border border-black px-3 py-2 text-center text-sm font-normal">
            {formatWeekRange(week.date)}
          </th>
        </tr>
      </thead>
      <tbody>
        {tasks.map((task, index) => (
          <tr key={`${week.date}-${index}`}>
            <td className="border border-black px-3 py-2 text-left align-top text-sm">{task}</td>
            <td className="w-32 border border-black px-3 py-2 text-center text-sm font-medium print:w-36">
              {week.participants[index]?.toUpperCase() ?? ''}
            </td>
          </tr>
        ))}
        {extraParticipants.map((participant, index) => (
          <tr key={`${week.date}-extra-${index}`}>
            <td className="border border-black px-3 py-2 text-left align-top text-sm">&nbsp;</td>
            <td className="w-32 border border-black px-3 py-2 text-center text-sm font-medium print:w-36">
              {participant.toUpperCase()}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

type RoutineScheduleGridProps = {
  tasks: string[];
  schedule: RoutineWeek[];
};

export function RoutineScheduleGrid({ tasks, schedule }: RoutineScheduleGridProps) {
  return (
    <div className="routine-schedule-grid mx-auto max-w-2xl space-y-6 print:flex print:max-w-none print:flex-col print:gap-[0.8cm] print:space-y-0">
      {schedule.map((week) => (
        <RoutineWeekTable key={week.date} week={week} tasks={tasks} />
      ))}
    </div>
  );
}
