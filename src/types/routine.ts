export type RoutineWeek = {
  date: string;
  participants: string[];
};

export type RoutineScheduleResponse = {
  id: string;
  startDate: string;
  tasks: string[];
  schedule: RoutineWeek[];
};

export type RoutineListItem = {
  id: string;
  startDate: string;
};

export type CreateRoutineBody = {
  startDate: string;
  participants: string[];
  tasks?: string[];
};
