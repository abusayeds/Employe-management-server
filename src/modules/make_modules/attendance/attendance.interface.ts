import type { Moment } from "moment";
import type { Types } from "mongoose";

import type { AttendenceStatus } from "./attendance.model";
import type { TEmployee, TShift } from "../employee/employee.interface";

export type TAttendance = {
  id: Types.ObjectId;
  company_id: Types.ObjectId;
  branch_id: Types.ObjectId;
  user_id: Types.ObjectId;
  attendance: [
    {
      type: AttendenceStatus;
      first_check_in: string | null;
      first_check_out: string | null;
      duration: number;
      actual_attendance?: string;
    },
    {
      type: AttendenceStatus;
      first_check_in: string | null;
      first_check_out: string | null;
      duration: number;
      actual_attendance?: string;
    },
  ];
  location: string;
  is_accepted: boolean;
  remark: string;
  created_at: Date;
  updated_at: Date;
};

export type AttendanceParams = {
  employee: any;
  firstCurrentTime?: string;
  secondCurrentTime?: string;
  location: string;
  remarks?: string;
  isWithInOneHourOfFirstCheckIn: boolean;
  isBetweenTwoHoursOfFirstCheckIN: boolean;
  isBetweenFirstWorkTimes: boolean;
  isWithInOneHourOfSecondCheckIn: boolean;
  isBetweenTwoHoursOfSecondCheckIN: boolean;
  isBetweenSecondWorkTimes: boolean;
};

export type TimeInfoReturnType = {
  timeRightNow: Moment;
  currentDate: string;
  currentDay: string;
  shiftName: "free" | "intensive" | "split";
  company_id: Types.ObjectId;
  branch_id: Types.ObjectId;
  user_id: Types.ObjectId;
  currentTime: string;
  employeeWorkshift: TShift;
};

export type FreeAttendanceTypeParams = {
  employee: TEmployee;
  currentTime: string;
  location: string;
  firstAttendance?: TAttendance["attendance"][0];
  attendanceType?: AttendenceStatus;
};

export type CheckLeaveParams = {
  company_id: Types.ObjectId;
  branch_id: Types.ObjectId;
  user_id: Types.ObjectId;
  employee_id: Types.ObjectId;
  currentDate: Moment | string | Date;
};

export interface AttendanceInfo {
  _id: string;
  user_id: string;
  company_id: string;
  branch_id?: string;
  attendance: IAttendanceDetail[];
  location: string;
  is_accepted: boolean;
  remark?: string;
  createdAt: Date;
  updatedAt: Date;
}
interface IAttendanceDetail {
  type: AttendenceStatus;
  first_check_in?: string;
  first_check_out?: string;
  second_check_in?: string;
  second_check_out?: string;
  duration?: number;
  actual_attendance?: AttendenceStatus;
}
