import { Types } from "mongoose";
import { IUser } from "../../../basic_modules/user/user.interface";
import { TAttendance } from "../attendance.interface";
import { AttendenceStatus } from "../attendance.model";

export type TAttendanceRequest = {
  _id?: Types.ObjectId;
  company_id: Types.ObjectId;
  branch_id: Types.ObjectId;
  employee_id: Types.ObjectId | IUser;
  attendance_id: Types.ObjectId | TAttendance;
  type: AttendenceStatus;
};
