/* eslint-disable @typescript-eslint/no-explicit-any */
// eslint-disable-next-line @typescript-eslint/no-explicit-any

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
  shiftName?: string;
  remark: string;
  createdAt: Date;
  updatedAt: Date;
};

export type AttendanceParams = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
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

export type UpdateFirstCheckInParams = {
  employee: TEmployee;
  firstCurrentTime: string;
  location: string;
  remarks: string;
  attendanceType: AttendenceStatus;
  events: "check-in" | "check-out";
};
export type AttendanceInformationUpdateParams = {
  employee: TEmployee;
  startOfDay: string;
  attendanceType: AttendenceStatus;
  shiftName: "free" | "intensive" | "split";
};
export type CreateAttendanceParams = {
  employee: TEmployee;
  currentTime: string;
  duration: number;
  events?: "check-in" | "check-out";
  attendanceType: AttendenceStatus;
  attendanceInfo: OptionalInformationOfAttendanceParams;
};
export type OptionalInformationOfAttendanceParams = {
  location: string;
  remark: string;
  is_accepted: boolean;
  shiftName?: string;
};
export type TimeCalculationParams = {
  checkInTime: string;
  graceTime: number;
  checkOutTime: string;
};
export type TimeCalculationOutput = {
  isWithinOneHour: boolean;
  inBetweenTwoHoursOfCheckIn: boolean;
  currentTime: string;
  oneHourBeforeCheckIn: string;
  isBetweenWorkTimes: boolean;
};
