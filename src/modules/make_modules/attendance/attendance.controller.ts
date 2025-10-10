/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Request, Response } from "express";
import httpStatus from "http-status";

import { attendanceService } from "./attendance.service";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";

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
  console.log(result);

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
export const attendanceController = {
  createAttendance,
};
