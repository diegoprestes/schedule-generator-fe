export type BathDay = {
  date: string;
  firstPair: string[];
  secondPair: string[];
};

export type BathScheduleResponse = {
  id: string;
  startDate: string;
  schedule: BathDay[];
};

export type BathListItem = {
  id: string;
  startDate: string;
};

export type CreateBathBody = {
  startDate: string;
  daysOff: string[];
  participants: string[];
};
