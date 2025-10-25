import type { Request } from "express";
import httpStatus from "http-status";

import { role } from "./../../../utils/role";
/* eslint-disable @typescript-eslint/no-explicit-any */

import type { TEventOrHoliday } from "./eventOrHoliday.interface";
import { holidayService } from "./eventOrHoliday.service";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import type { TNotification } from "../../basic_modules/notifications/notification.interface";
import { notifucationService } from "../../basic_modules/notifications/notification.service";
import type { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import type { TCompany } from "../company/company.inteface";

const createEventOrHoliday = catchAsync(async (req: any, res) => {
  const creator_id = req.user._id;
  const start_date = req.body.start_date;
  const end_date = req.end_date;

  console.log(req.user);
  if (new Date(start_date) > new Date(end_date)) {
    throw new AppError(httpStatus.BAD_REQUEST, "Start date cannot be after end date.");
  }
  const result: TEventOrHoliday = await holidayService.createEventOrHolidayDB(req.body, creator_id);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: `${result.type === "event" ? "Event" : "Holiday"} created successfully ",`,
    data: result,
  });
  const user: IUser | null = await UserModel.findById(creator_id).populate("company");
  const company = user?.company as TCompany;
  const notificationPayload: TNotification = {
    title: `${company.name} has announced a ${result.type === "event" ? "Event" : "Holiday"}  ",`,
    sender_id: creator_id,
    notify_to: role.employee,
    company_id: creator_id,
  };
  await notifucationService.createNotificationDB(notificationPayload);
});
const allEventOrHoliday = catchAsync(async (req: Request, res) => {
  let company_id = req.user._id;
  const user = req.user;
  console.log(user);
  const { type, term, page, limit } = req.query;
  if (type !== "event" && type !== "holiday" && type !== undefined) {
    throw new AppError(httpStatus.BAD_REQUEST, "Type must be either 'event' or 'holiday'");
  }
  if (term && typeof term !== "string") {
    throw new AppError(httpStatus.BAD_REQUEST, "Term must be a string");
  }
  if (page && isNaN(Number(page))) {
    throw new AppError(httpStatus.BAD_REQUEST, "Page must be a number");
  }
  if (limit && isNaN(Number(limit))) {
    throw new AppError(httpStatus.BAD_REQUEST, "Limit must be a number");
  }
  if (req.user.role !== role.company_owner && req.user.role !== role.employee) {
    throw new AppError(httpStatus.FORBIDDEN, "You are not authorized to access this resource.");
  }
  if (req.user.role === role.employee) {
    company_id = req.user.company_id;
  }
  const result = await holidayService.allEventOrHolidayDB(company_id, req.query, req.user);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Event or Holiday fetched successfully.",
    pagination: result.pagination,
    data: result.info,
  });
  // return res.status(200).json({
  //   success: true,
  //   statusCode: httpStatus.OK,
  //   message: "Event or Holiday fetched successfully.",
  //   pagination: result.pagination,
  //   data: result.all,
  // });
});

const updateEventOrHoliday = catchAsync(async (req: any, res) => {
  const company_id = req.user._id;
  const { id } = req.params;
  const updateData = req.body;
  const result = await holidayService.updateEventOrHolidayDB(company_id, id, updateData);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Event or Holiday updated successfully.",
    data: result,
  });
});

const deleteEventOrHoliday = catchAsync(async (req: any, res) => {
  const company_id = req.user._id;
  const { id } = req.params;
  const result = await holidayService.deleteEventOrHolidayDB(company_id, id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Event or Holiday deleted successfully.",
    data: result,
  });
});

export const eventOrHolidayController = {
  createEventOrHoliday,
  allEventOrHoliday,
  updateEventOrHoliday,
  deleteEventOrHoliday,
};
