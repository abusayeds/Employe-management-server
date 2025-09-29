/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-explicit-any */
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
const isValidDate = (date: Date): boolean => {
  return date instanceof Date && !isNaN(date.getTime());
};
const calculateDaysBetween = (startDate: Date, endDate: Date): number => {
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  return Math.ceil(diffTime / (1000 * 3600 * 24));
};

const createLeavesRequest = catchAsync(async (req: any, res) => {
  const creator_id = req.user._id;
  const leave_id = req.params.leave_id;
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
    creator_id,
    leave_id,
    daysCount,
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
  console.log(notificationPayload);

  await notifucationService.createNotificationDB(notificationPayload);
});

const allRequest = catchAsync(async (req: any, res) => {
  const id = req.user._id;
  const userRole = req?.user?.role;
  let result: any;
  if (userRole === role.inspector) {
    const ins: IUser | null = await UserModel.findById(id);
    // console.log(ins.company_id);
    if (!ins) {
      throw new AppError(500, "Internal Server Error");
    }
    if (!ins.company_id) {
      throw new AppError(500, "Internal Server Error");
    }

    result = await leaveRequestService.allRequestDB(ins.company_id, userRole, req.query);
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
    req.body.accepted_at = new Date();
  }
  const result = await LeaveRequestModel.findByIdAndUpdate(id, { ...req.body }, { new: true });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Leave request  list retrieved successfully",
    data: result,
  });
});

export const leavesRequestController = {
  createLeavesRequest,
  allRequest,
  hendleRequest,
  whosOnLeave,
};
