/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Request, Response } from "express";
import httpStatus from "http-status";

import { Attendance, AttendenceStatus } from "./attendance.model";
import { attendanceService, checkEmployeeLeave, timeInfo } from "./attendance.service";
import AppError from "../../../errors/AppError";
import { logger } from "../../../logger/logger";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import type { TEmployee } from "../employee/employee.interface";
import { todayFromStartToEnd } from "../employee/utils";
import { EventOrHolidayModel } from "../eventOrHoliday/eventOrHoliday.model";

const createAttendance = catchAsync(async (req: Request, res: Response) => {
  const body = req.body;

  const user = req.user;
  if (!body.location) {
    throw new AppError(400, "Location is required");
  }
  if (!user) {
    throw new AppError(400, "User Information not provided!");
  }
  if (!user._id) {
    throw new AppError(400, "User Information not provided!");
  }

  const result = await attendanceService.checkAttendance({
    userId: user._id.toString(),
    location: body.location,
    remarks: body.remarks,
  });
  // console.log(result);
  logger.info(`Attendance for ${user.name} is ${JSON.stringify(result)}`);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Check in successfully.",
    data: result,
  });
});
export const getAttendanceCharts = async (req: Request, res: Response) => {
  const { companyId, dateRange } = req.query;

  if (!companyId) {
    throw new AppError(400, "Company Id is required");
  }

  const range = Number(dateRange) || 30;

  const result = await attendanceService.attendanceCharts({
    companyId: companyId.toString(),
    dateRange: range,
  });

  // Convert Map to plain object
  const formattedResult = Object.fromEntries(result);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Check in successfully.",
    data: formattedResult,
  });
};
export const getTodaysAttendance = catchAsync(async (req: Request, res: Response) => {
  const employee = req.user?.employee;
  // console.log(req.user);
  if (!employee) {
    throw new AppError(400, "Employee Information not provided");
  }
  // console.log(user_id);
  // if (typeof user_id !== "string") {
  //   throw new AppError(400, "Employee id should be string");
  // }
  const { startOfDay, endOfDay } = todayFromStartToEnd();

  const {
    currentDate,
    currentDay,
    shiftName,
    company_id,
    branch_id,
    user_id,
    currentTime,
    employeeWorkshift,
  } = timeInfo(req.user.employee as TEmployee);
  const result = (await Attendance.findOne({
    user_id: employee.user_id,
    company_id: employee.company_id,
    createdAt: {
      $gte: startOfDay,
      $lte: endOfDay,
    },
  }).lean()) as any;

  const holidays = (await EventOrHolidayModel.findOne({
    company_id: employee.company_id,
    start_date: { $lte: startOfDay },
    end_date: { $gte: endOfDay },
  })) as unknown as any;
  // console.log(holidays);

  const checkLeaves = await checkEmployeeLeave({
    company_id,
    branch_id,
    user_id,
    employee_id: employee._id,
    currentDate,
  });

  if (checkLeaves) {
    throw new AppError(403, "You are on Leave today.");
  }
  // const leave = await l
  if (holidays) {
    throw new AppError(403, "Today is Holiday.");
  }
  if (!result) {
    throw new AppError(404, "No checks in today .");
  }

  result.is_compatible_for_checkout = false;
  result.is_compatible_for_checkin = true;
  result.is_todays_checkin_completed = false;

  result.attendance.forEach((item: any, i: number) => {
    if (i === 0) {
      result.firstCheckIn = item;
      if (
        item.first_check_in &&
        (item.type === AttendenceStatus.PRESENT || item.type === AttendenceStatus.LATE)
      ) {
        result.is_compatible_for_checkout = true;
        result.is_compatible_for_checkin = false;
      }

      if (
        item.first_check_in &&
        item.first_check_out &&
        (item.type === AttendenceStatus.PRESENT || item.type === AttendenceStatus.LATE)
      ) {
        result.is_compatible_for_checkin = false;
        result.is_compatible_for_checkout = false;
        result.is_todays_checkin_completed = true;
      }
    } else {
      if (
        item.first_check_in &&
        (item.type === AttendenceStatus.PRESENT || item.type === AttendenceStatus.LATE)
      ) {
        result.is_compatible_for_checkout = true;
        result.is_compatible_for_checkin = false;
      }
      if (
        item.first_check_in &&
        item.first_check_out &&
        (item.type === AttendenceStatus.PRESENT || item.type === AttendenceStatus.LATE)
      ) {
        result.is_compatible_for_checkin = false;
        result.is_compatible_for_checkout = false;
        result.is_todays_checkin_completed = true;
      }
      result.secondCheckIn = item;
    }
  });
  delete result.attendance;
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Today's check in retrived successfully",
    data: result,
  });
});
export const attendanceController = {
  createAttendance,
  getTodaysAttendance,
};
