import type { Types } from "mongoose";

import type { IUser } from "../../../basic_modules/user/user.interface";
import type { TAttendance } from "../attendance.interface";
import type { AttendenceStatus } from "../attendance.model";

export type TAttendanceRequest = {
  _id?: Types.ObjectId;
  company_id: Types.ObjectId;
  branch_id?: Types.ObjectId;
  employee_id: Types.ObjectId | IUser;
  attendance_id: Types.ObjectId | TAttendance;
  which_shift?: string;
  type: AttendenceStatus;
  date?: string;
  remarks?: string;
  status: string;
};
