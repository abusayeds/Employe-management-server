/* eslint-disable @typescript-eslint/no-explicit-any */
import type { NextFunction } from "express";
import moment from "moment";

import { work_Shift, work_shifts } from "./employee.constant";
import type { TEmployee } from "./employee.interface";
import AppError from "../../../errors/AppError";

export const EmployeeCreationValidation = (payload: TEmployee, next: NextFunction) => {
  if (!work_shifts.includes(payload.work_shift.shiftName)) {
    throw new AppError(
      400,
      "Invalid shift name provided. It must be one of 'free', 'intensive', or 'split'.",
    );
  }

  const { shiftName, start_time, end_time, first_time, second_time } = payload.work_shift;

  if (shiftName === work_Shift.free) {
    if (start_time || end_time || first_time || second_time) {
      throw new AppError(400, " ❌ For 'free' shift, no time fields are allowed.");
    }
  }

  if (shiftName === work_Shift.intensive) {
    if (!start_time || !end_time) {
      throw new AppError(400, "For 'intensive' shift, start_time and end_time must be provided.");
    }
    if (first_time || second_time) {
      throw new AppError(
        400,
        "For 'intensive' shift, first_time and second_time are not allowed. ❌",
      );
    }
  }

  if (shiftName === work_Shift.split) {
    if (!first_time || !second_time) {
      throw new AppError(
        400,
        "For 'split' shift, both first_time and second_time must be provided.",
      );
    }
    if (
      !first_time.start_time ||
      !first_time.end_time ||
      !second_time.start_time ||
      !second_time.end_time
    ) {
      throw new AppError(400, "For 'split' shift, all start_time and end_time must be provided.");
    }
    if (start_time || end_time) {
      throw new AppError(400, "For 'split' shift, start_time and end_time are not allowed. ❌");
    }
  }

  next();
};

export const calculateDuration = (start: string, end: string): string => {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);

  const startMinutes = sh * 60 + sm;
  const endMinutes = eh * 60 + em;

  if (endMinutes <= startMinutes) {
    throw new Error("end_time must be greater than start_time");
  }

  const diffMinutes = endMinutes - startMinutes;
  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;

  return `${hours}h ${minutes}m`;
};

export const durationCalculationInMinutes = ({
  start,
  end,
}: {
  start: string | null;
  end: string | null | undefined;
}): number => {
  if (!start || !end) {
    return 0;
  }
  return moment(start, "HH:mm:ss").diff(moment(end, "HH:mm:ss"), "minutes");
};

export function todayFromStartToEnd() {
  const currentDate = new Date().toISOString();
  const startOfDay = new Date(currentDate);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(currentDate);
  endOfDay.setHours(23, 59, 59, 999);
  return { startOfDay, endOfDay };
}
export function monthRange(
  monthName: string,
  year: number,
): { startOfMonth: Date; endOfMonth: Date } {
  // console.log(offsetMonths)
  const base = moment().year(year).month(monthName);

  const startOfMonth = base.clone().startOf("month").toDate();
  const endOfMonth = base.clone().endOf("month").toDate();

  return { startOfMonth, endOfMonth };
}
// console.log(monthStart())
// export function todayFromStartToEnd() {
//   const currentDate = new Date().toISOString();
//   const startOfDay = new Date(currentDate);
//   startOfDay.setHours(0, 0, 0, 0);

//   const endOfDay = new Date(currentDate);
//   endOfDay.setHours(23, 59, 59, 999);
//   return { startOfDay, endOfDay };
// }
