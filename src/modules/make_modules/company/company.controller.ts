/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Request, Response } from "express";
import httpStatus from "http-status";
import moment from "moment";

import type { TCompany } from "./company.inteface";
import { companyService } from "./company.service";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import { role } from "../../../utils/role";
import sendResponse from "../../../utils/sendResponse";
import type { TNotification } from "../../basic_modules/notifications/notification.interface";
import { notifucationService } from "../../basic_modules/notifications/notification.service";
import type { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { attendanceController } from "../attendance/attendance.controller";
import { Attendance } from "../attendance/attendance.model";
import { attendanceService } from "../attendance/attendance.service";
import type { TCollaborator } from "../collaborator/collaborator.interface";
import { EmployeeModel } from "../employee/employee.model";
import { monthRange } from "../employee/utils";

const createCompany = catchAsync(async (req: any, res) => {
  const creator_id = req.user._id;
  const creator_role = req.user.role;
  req.body.role = role?.company_owner;
  req.body.is_email_verified = true;
  const result: TCompany = await companyService.createCompanyDB(req.body, creator_id, creator_role);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Company created successfully.",
    data: result,
  });
  const user: IUser = await UserModel.findById(creator_id).populate("collaborator");

  if (result && creator_role === role.collaborator) {
    const collaborator = user.collaborator as TCollaborator;
    const payload: TNotification = {
      notify_to: role.super_admin,
      sender_id: [creator_id],
      title: "New Company Created",
      details: `A new comapany, ${result.name}, has been added to ${collaborator.name}.`,
    };
    await notifucationService.createNotificationDB(payload);
  }
});
const gobalCalander = catchAsync(async (req: any, res) => {
  const company_id = req.user._id;
  const { date } = req.query;
  const parsedDate = moment(date);

  if (!parsedDate.isValid()) {
    throw new AppError(httpStatus.BAD_REQUEST, "Date should be in a valid date format");
  }
  const year = parsedDate.year();
  const month = parsedDate.month() + 1;
  const result = await companyService.gobalCalanderDB(company_id, year, month);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Gobal calander get successfully.",
    data: result,
  });
});

const dashboardCompany = async (userId: string, dateRange: number) => {
  // const userId = req.user.id;
  // total inspector
  const totalInspector = await UserModel.find({
    role: "inspector",
    company_id: userId,
  }).countDocuments();

  // total employee
  const totalEmployee = await EmployeeModel.find({
    role: "employee",
    company_id: userId,
  }).countDocuments();

  // Todays total attendance

  const now = new Date();
  const monthName = moment(now).format("MMMM");
  const { startOfMonth, endOfMonth } = monthRange(monthName, now.getFullYear());
  const startOfDay = moment(now).startOf("day").toDate();
  const endOfDay = moment(now).endOf("day").toDate();
  const totalPresent = await Attendance.countDocuments({
    company_id: userId,
    createdAt: { $gte: startOfDay, $lt: endOfDay },
    "attendance.type": { $in: ["PRESENT", "MANUAL_PRESENT"] },
  });

  // total absent
  const totalAbsent = await Attendance.countDocuments({
    company_id: userId,
    createdAt: { $gte: startOfDay, $lt: endOfDay },
    "attendance.actual_attendance": { $in: ["ABSENT", "MANUAL_ABSENT"] },
  });
  const dashboardOverview = await attendanceService.attendanceCharts({
    companyId: userId,
    dateRange,
  });
  console.log("From dashboard overview", dashboardOverview);
  return {
    message: "Company statistic reterive successfully",
    data: {
      totalInspector,
      totalEmployee,
      totalPresent,
      totalAbsent,
      charts: Object.fromEntries(dashboardOverview),
    },
  };
};

const getSingleCompany = catchAsync(async (req: Request, res: Response) => {
  const company_id = req.params.company_user_id;
  if (!company_id) {
    throw new AppError(httpStatus.BAD_REQUEST, "Company id is required");
  }
  const result = await companyService.singleCompany(company_id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Company fetched successfully.",
    data: result,
  });
});

// const getCompanyDashboardOverview = catchAsync(async (req: any, res: Response) => {
//   const company_id = req.user._id;

//   const result = await companyService.companyDashboardOverview(company_id);
//   sendResponse(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: "Company dashboard overview fetched successfully.",
//     data: result,
//   });
// });
export const companyController = {
  createCompany,
  gobalCalander,
  getSingleCompany,
  dashboardCompany,
};
