/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Request, Response } from "express";
import httpStatus from "http-status";

import { attendanceRequestService } from "./attendance.request.service";
import AppError from "../../../../errors/AppError";
import catchAsync from "../../../../utils/catchAsync";
import { role } from "../../../../utils/role";
import sendResponse from "../../../../utils/sendResponse";
import type { IUser } from "../../../basic_modules/user/user.interface";
import { UserModel } from "../../../basic_modules/user/user.model";

const createAttendanceRequest = catchAsync(async (req: Request, res: Response) => {
  const employee_id = req.user._id;
  const user = req.user;
  const result = await attendanceRequestService.createAttendanceRequestDB(
    employee_id,
    req.body,
    user,
  );
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Request send !",
    data: result,
  });
});

const updateAttendance = catchAsync(async (req: Request, res: Response) => {
  const attendance_id = req.params.attendance_id;
  const params = req.query.action;
  const reason = req.query.reason || "";
  if (!attendance_id) {
    throw new AppError(httpStatus.BAD_REQUEST, "Attendance Information is required");
  }
  let result;
  if (params === "accepted") {
    result = await attendanceRequestService.acceptAttendanceRequest(attendance_id);
  } else {
    result = await attendanceRequestService.rejectAttendanceRequest(attendance_id);
  }
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Request send !",
    data: result,
  });
});

const allAttendanceRequest = catchAsync(async (req: Request, res: Response) => {
  const id = req.user._id;
  const user = req.user;
  const userRole = req?.user?.role;
  const query = req.query;
  let result: any;
  if (userRole === role.inspector) {
    const ins: IUser | null = await UserModel.findById(id);
    if (!ins) {
      throw new AppError(httpStatus.NOT_FOUND, "inspector not found");
    }
    result = await attendanceRequestService.allAttendanceRequestDB(
      ins.company_id,
      userRole,
      req.query,
    );
  } else if (userRole === role.branch) {
    query.for = role.branch;
    result = await attendanceRequestService.allAttendanceRequestDB(user._id, userRole, query);
  } else {
    result = await attendanceRequestService.allAttendanceRequestDB(id, userRole, req.query);
  }
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Attendance request  list retrieved successfully",
    pagination: result.pagination,
    data: result.data,
  });
});

const getAttendanceRequestByAttendanceIdController = async (req: Request, res: Response) => {
  try {
    const { attendance_id } = req.params;

    const data = await attendanceRequestService.getAttendanceRequestByAttendanceId(
      attendance_id,
      req.user,
    );

    res.status(200).json({
      success: true,
      message: "Attendance request fetched successfully",
      data,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to fetch attendance request",
    });
  }
};
export const attendanceRequestController = {
  createAttendanceRequest,
  allAttendanceRequest,
  updateAttendance,
  getAttendanceRequestByAttendanceIdController,
};
