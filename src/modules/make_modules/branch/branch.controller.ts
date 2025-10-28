/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import moment from "moment";
import type { Types } from "mongoose";

import BranchModel from "./branch.model";
import { branchService } from "./branch.service";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import { role } from "../../../utils/role";
import sendResponse from "../../../utils/sendResponse";
import { checkEmailExists, checkEmailFormat, checkUserExists } from "../../../utils/utils";
import type { TNotification } from "../../basic_modules/notifications/notification.interface";
import { notifucationService } from "../../basic_modules/notifications/notification.service";
import type { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { Attendance } from "../attendance/attendance.model";
import { attendanceService } from "../attendance/attendance.service";
import type { TCompany } from "../company/company.inteface";
import { EmployeeModel } from "../employee/employee.model";

const createBranch = catchAsync(async (req: any, res) => {
  const companyId = req.user._id;
  const { email } = req.body;
  if (!email) {
    throw new AppError(httpStatus.BAD_REQUEST, "email is required.");
  }
  await checkEmailFormat(email);
  await checkEmailExists(email);
  req.body.role = role.branch;
  req.body.is_email_verified = true;
  const result = await branchService.createBranchDB(req.body, companyId);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Brance created successfully.",
    data: result,
  });
  const findCompany: IUser = await UserModel.findById(companyId).populate("company");

  if (findCompany?.company && result) {
    const company = findCompany.company as TCompany;
    const payload: TNotification = {
      notify_to: role.super_admin,
      sender_id: [companyId],
      title: "New Branch Created",
      target_id: [company.collaborator_id as Types.ObjectId],
      details: `A new branch, ${result.name} , has been added to  ${company.name}.`,
    };
    await notifucationService.createNotificationDB(payload);
  }
});

const myBranches = catchAsync(async (req: any, res) => {
  let company_id = req.user._id;
  let results;
  if (req.params.id) {
    company_id = req.params.id;
    results = await branchService.myBranchesDB(req.query, company_id);
  } else {
    results = await branchService.myBranchesDB(req.query, company_id);
  }
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Branches  list retrieved successfully",
    pagination: results.pagination,
    data: results.branches,
  });
});

const branchStats = async (userId: string, dateRange: number, user?: IUser) => {
  // const userId = req.user.id;
  // total inspector
  // console.log(req.)
  console.log(user);
  if (!user?.branch) {
    throw new AppError(400, "No branch found!");
  }
  const totalInspector = await UserModel.find({
    role: "inspector",
    branch_id: userId,
  }).countDocuments();
  const branch = await BranchModel.findOne({
    _id: user.branch,
  }).populate("company_id");
  // total employee
  const totalEmployee = await EmployeeModel.find({
    role: "employee",
    branch_id: userId,
  }).countDocuments();

  // Todays total attendance

  const now = new Date();
  const startOfDay = moment(now).startOf("day").toDate();
  const endOfDay = moment(now).endOf("day").toDate();
  const totalPresent = await Attendance.countDocuments({
    branch_id: userId,
    createdAt: { $gte: startOfDay, $lt: endOfDay },
    "attendance.type": { $in: ["PRESENT", "MANUAL_PRESENT"] },
  });

  // total absent
  const totalAbsent = await Attendance.countDocuments({
    branch_id: userId,
    createdAt: { $gte: startOfDay, $lt: endOfDay },
    "attendance.actual_attendance": { $in: ["ABSENT", "MANUAL_ABSENT"] },
  });
  const dashboardOverview = await attendanceService.attendanceCharts({
    companyId: "",
    dateRange,
    branchId: userId,
  });
  return {
    message: "Branch statistic reterive successfully",
    data: {
      totalInspector,
      totalEmployee,
      totalPresent,
      totalAbsent,
      companyInfo: branch?.company_id,
      charts: Object.fromEntries(dashboardOverview),
    },
  };
};
const updateBranch = catchAsync(async (req: any, res) => {
  const { branch_id } = req.params;
  const user = await checkUserExists(branch_id);
  const result = await branchService.updateBranchDB(
    req.body,
    branch_id,
    user.branch as Types.ObjectId,
  );
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Branch update successfully.",
    data: result,
  });
});
export const branchController = {
  createBranch,
  myBranches,
  updateBranch,
  branchStats,
};
