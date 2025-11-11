import { TCompany } from './company.inteface';
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Request, Response } from "express";
import httpStatus from "http-status";
import moment from "moment";
import { companyService } from "./company.service";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import { role } from "../../../utils/role";
import sendResponse from "../../../utils/sendResponse";
import type { TNotification } from "../../basic_modules/notifications/notification.interface";
import { notifucationService } from "../../basic_modules/notifications/notification.service";
import type { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { Attendance } from "../attendance/attendance.model";
import { attendanceService } from "../attendance/attendance.service";
import type { TCollaborator } from "../collaborator/collaborator.interface";
import { EmployeeModel } from "../employee/employee.model";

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
const inspectorDashboard = async (userId: string,) => {
  const myData = await UserModel.findById(userId)
    .populate({
      path: "company_id",
      populate: {
        path: "company",
        select: "address"
      }
    }) as IUser;
  const company = myData.company_id as TCompany as any
  const address = company?.company.address || ""
  const totalEmployee = await EmployeeModel.find({ role: "employee", company_id: myData.company_id, }).countDocuments();
  return {
    message: "Inspector statistic retrieved successfully",
    data: {
      totalEmployee,
      companyAddress: address,
      companyInfo: myData.company_id
    },
  };
};

const inspectorOverview = async (userId: string) => {
  const totalEmployee = await EmployeeModel.countDocuments({ company_id: userId });
  const company = await UserModel.findOne({ _id: userId }).populate("company_id");
  return {
    totalEmployee,
    company,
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

const updateCheckInAvailabilityController = async (req: Request, res: Response) => {
  try {
    // const { company_id } = req.params;
    const company_id = req.user.company._id;
    if (!company_id) {
      throw new AppError(400, "Your check in service is not available now .");
    }
    const { is_checkIn_available } = req.body;

    if (typeof is_checkIn_available !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "is_checkIn_available must be a boolean (true or false)",
      });
    }

    const result = await companyService.updateCheckInAvailability(company_id, is_checkIn_available);

    res.status(200).json({
      success: true,
      message: result.message,
      data: result.company,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update check-in availability",
    });
  }
};
const updateQuoteEnableDisableController = async (req: Request, res: Response) => {
  try {
    // const { company_id } = req.params;
    const company_id = req.user.company._id;
    if (!company_id) {
      throw new AppError(400, "Your check in service is not available now .");
    }
    const { is_quote_available } = req.body;

    if (typeof is_quote_available !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "is_quote_available must be a boolean (true or false)",
      });
    }

    const result = await companyService.updateQuoteManagement(company_id, is_quote_available);

    res.status(200).json({
      success: true,
      message: result.message,
      data: result.company,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update check-in availability",
    });
  }
};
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
  updateCheckInAvailabilityController,
  updateQuoteEnableDisableController,
  inspectorOverview,
  inspectorDashboard
};
