/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";

import { attendanceService } from "./attendance.service";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";

const createAttendance = catchAsync(async (req: any, res) => {
  const body = req.body;

  const user = req.user;
  if (!body.location) {
    throw new AppError(400, "Location is required");
  }

  const result = await attendanceService.checkAttendance({
    userId: user._id,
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

export const attendanceController = {
  createAttendance,
};
