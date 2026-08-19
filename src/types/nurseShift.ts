export type NurseShiftPerson = {
  name: string;
  shiftTime: string;
};

export type NurseShiftDay = {
  date: string;
  people: NurseShiftPerson[];
};

export type NurseShiftScheduleResponse = {
  id: string;
  startDate: string;
  days: NurseShiftDay[];
};

export type NurseShiftListItem = {
  id: string;
  startDate: string;
};

export type CreateNurseShiftBody = {
  startDate: string;
  assignments: NurseShiftPerson[];
};
