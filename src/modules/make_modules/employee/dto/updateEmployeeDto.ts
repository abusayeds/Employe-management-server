import type { Types } from "mongoose";

import type { WeekDay } from "../employee.interface";
// import type { work_Shift } from "./../employee.constant";

export interface TimeSlotDTO {
  start_time?: string;
  end_time?: string;
}

export interface WorkShiftDTO {
  shiftName?: string;
  first_time?: TimeSlotDTO;
  second_time?: TimeSlotDTO;
  start_time?: string;
  end_time?: string;
  grace_time?: number;
}

export interface UpdateEmployeeDTO {
  name?: string;
  role?: string;
  designation?: string;
  address?: string;
  weekEnd?: WeekDay[];
  is_active?: boolean;
  work_shift?: WorkShiftDTO;
  branch?: Types.ObjectId;
}
