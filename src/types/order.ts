export type ScheduleDay = {
  date: string;
  dayOff: boolean;
  participants: string[];
};

export type OrderScheduleResponse = {
  id: string;
  startDate: string;
  schedule: ScheduleDay[];
};

export type OrderListItem = {
  id: string;
  startDate: string;
};

export type CreateOrderBody = {
  startDate: string;
  participants: string[];
  daysOff?: string[];
};
