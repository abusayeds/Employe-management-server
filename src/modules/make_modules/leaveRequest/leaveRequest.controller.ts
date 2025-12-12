/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Request, Response } from "express";
import httpStatus from "http-status";
import moment from "moment";

import type { TLeaveRequest } from "./leaveRequest.interface";
import { LeaveRequestModel } from "./leaveRequest.model";
import { leaveRequestService } from "./leaveRequest.service";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import { role } from "../../../utils/role";
import sendResponse from "../../../utils/sendResponse";
import type { TNotification } from "../../basic_modules/notifications/notification.interface";
import { notifucationService } from "../../basic_modules/notifications/notification.service";
import type { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import type { TEmployee } from "../employee/employee.interface";
import { LeaveModel } from "../leave-Balance/laveBalace.model";
const isValidDate = (date: Date): boolean => {
  return date instanceof Date && !isNaN(date.getTime());
};
const calculateDaysBetween = (startDate: Date, endDate: Date): number => {
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  return Math.ceil(diffTime / (1000 * 3600 * 24));
};

const createLeavesRequest = catchAsync(async (req: any, res) => {
  const { id } = req.params;
  const creator_id = req.user._id;
  const companyId = req.user.employee.company_id;
  const findLeave = await LeaveModel.findOne({ company_id: companyId, _id: id });
  if (!findLeave) {
    throw new AppError(httpStatus.NOT_FOUND, "Leave type not found");
  }
  const payload: TLeaveRequest = req.body;
  if (!payload.start_date || !payload.end_date) {
    throw new AppError(httpStatus.BAD_REQUEST, "Please provide both start_date and end_date.");
  }

  const startDate = new Date(payload.start_date);
  const endDate = new Date(payload.end_date);

  if (!isValidDate(startDate) || !isValidDate(endDate)) {
    throw new AppError(httpStatus.BAD_REQUEST, "Invalid date. Please provide a valid date format.");
  }
  if (startDate > endDate) {
    throw new AppError(httpStatus.BAD_REQUEST, "Start date cannot be after end date.");
  }
  const daysCount = calculateDaysBetween(startDate, endDate);
  const result: TLeaveRequest = await leaveRequestService.createLeaveRequestDB(
    req.body,
    companyId,
    creator_id,
    daysCount,
    id
  );
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Leave request sent successfully.",
    data: result,
  });

  const user: IUser | null = await UserModel.findById(creator_id).populate("employee");
  const employee = user?.employee as TEmployee;
  const notificationPayload: TNotification = {
    title: `${employee.name} sent a ${result.type} leave request.`,
    sender_id: creator_id,
    target_id: [result.company_id, result.branch_id],
  };


  await notifucationService.createNotificationDB(notificationPayload);
});

const allRequest = catchAsync(async (req: any, res) => {
  const id = req.user._id;
  const userRole = req?.user?.role;
  let result: any;
  if (userRole === role.inspector) {
    const ins: IUser | null = await UserModel.findById(id);
    if (!ins) {
      throw new AppError(httpStatus.NOT_FOUND, "inspector not found");
    }
    result = await leaveRequestService.allRequestDB(ins.company_id, userRole, req.query);
  } else if (userRole === role.branch) {
    result = await leaveRequestService.allRequestDB(id, userRole, req.query);
  } else {
    result = await leaveRequestService.allRequestDB(id, userRole, req.query);
  }
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Leave request  list retrieved successfully",
    pagination: result.pagination,
    data: result.data,
  });
});
const whosOnLeave = catchAsync(async (req: any, res) => {
  const days = parseInt(req.query.days) || 0;
  const startDate = moment().format("YYYY-MM-DD");
  const endDate = days > 0 ? moment().add(days, "days").format("YYYY-MM-DD") : startDate;
  const result = await LeaveRequestModel.find({
    start_date: { $lte: endDate },
    end_date: { $gte: startDate },
    status: "accepted",
    is_accepted: true,
  })
    .populate("user_id")
    .populate("employee_id");
  const modifyUser = result.map((request: TLeaveRequest) => {
    const user = request.user_id as IUser;
    const employee = request.employee_id as TEmployee;
    return {
      name: employee.name,
      image: user.image,
      designation: employee.designation,
    };
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Leave request list retrieved successfully",
    data: modifyUser,
  });
});

const hendleRequest = catchAsync(async (req: any, res) => {
  const { id } = req.params;
  if (!req.body.status) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "status is required, should be either 'accepted' or 'pending' or 'rejected'.",
    );
  }
  if (req.body.status === "accepted") {
    req.body.is_accepted = true;
    req.body.accepted_by = req.user._id;
    req.body.accepted_at = new Date();
  }
  const result = await LeaveRequestModel.findByIdAndUpdate(id, { ...req.body }, { new: true });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Leave request sent successfully",
    data: result,
  });
});

const getLeaveRequestsByEmployeeController = async (req: Request, res: Response) => {
  try {
    const employee_id = req.user._id;
    if (!employee_id) {
      throw new AppError(400, "employee id requred");
    }
    const data = await leaveRequestService.getLeaveRequestsByEmployee(employee_id);

    res.status(200).json({
      success: true,
      message: "Leave requests fetched successfully",
      data,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to fetch leave requests",
    });
  }
};
export const leavesRequestController = {
  createLeavesRequest,
  allRequest,
  hendleRequest,
  whosOnLeave,
  getLeaveRequestsByEmployeeController,
};
