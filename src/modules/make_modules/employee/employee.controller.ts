/* eslint-disable import/order */

import httpStatus from "http-status";
import type { Types } from "mongoose";

import type { TEmployee } from "./employee.interface";
import { EmployeeModel } from "./employee.model";
import { employeeService } from "./employee.service";
/* eslint-disable @typescript-eslint/no-explicit-any */

import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import { role } from "../../../utils/role";
import sendResponse from "../../../utils/sendResponse";
import type { TNotification } from "../../basic_modules/notifications/notification.interface";
import { notifucationService } from "../../basic_modules/notifications/notification.service";
import type { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import type { TBranch } from "../branch/branch.interface";
import type { TCompany } from "../company/company.inteface";
import { PurchasePlanModel } from "../purchasePlan/purchase-plan.model";
import type { Request, Response } from "express";

import { ensureConversationsForEmployee } from "../conversation/conversation.service";
import { logger } from "../../../logger/logger";

const createEmployee = catchAsync(async (req: any, res) => {
  const creator_id = req.user._id;
  const creator_role = req.user.role;
  const findCompanyOrBranch = await UserModel.findById(creator_id);
  if (!findCompanyOrBranch) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      `${creator_role === role.branch ? "Branch not found" : "Company not found"} `,
    );
  }
  if (creator_role === role.branch) {
    const user: IUser = await UserModel.findById(creator_id).populate("branch");
    const findBranch = user.branch as TBranch;
    req.body.branch_id = creator_id;
    req.body.company_id = findBranch.company_id;
    console.log(user);
  } else {
    req.body.company_id = creator_id;
  }
  req.body.role = role?.employee;
  req.body.is_email_verified = true;
  const result: TEmployee = await employeeService.createEmployeeDB(req.body, creator_id);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Employee created successfully.",
    data: result,
  });

  await PurchasePlanModel.findOneAndUpdate(
    { company_id: result.company_id },
    { $inc: { employee_limit: -1 } },
    { new: true },
  );

  const totalEmployee = await EmployeeModel.countDocuments({ company_id: result.company_id });
  await EmployeeModel.findByIdAndUpdate(
    result._id,
    { employeeId: totalEmployee + 1 },
    { new: true },
  );

  const findCompany: IUser = await UserModel.findById(result.company_id).populate("company");
  if (findCompany?.company && result) {
    const company = findCompany.company as TCompany;
    const payload: TNotification = {
      notify_to: role.super_admin,
      sender_id: [creator_id],
      title: "New Employee Created",
      target_id: [company.collaborator_id as Types.ObjectId, result.branch_id as Types.ObjectId],
      details: `A new employee, ${result.name} , has been added to  ${company.name}.`,
    };
    await notifucationService.createNotificationDB(payload);
  }
});

//  create employee with coversation

const createEmployeeWithConversation = catchAsync(async (req: any, res) => {
  const creator_id = req.user._id;
  const creator_role = req.user.role;
  const findCompanyOrBranch = await UserModel.findById(creator_id);
  if (!findCompanyOrBranch) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      `${creator_role === role.branch ? "Branch not found" : "Company not found"} `,
    );
  }
  if (creator_role === role.branch) {
    const user: IUser = await UserModel.findById(creator_id).populate("branch");
    const findBranch = user.branch as TBranch;
    req.body.branch_id = creator_id;
    req.body.company_id = findBranch.company_id;
    console.log(user);
  } else {
    req.body.company_id = creator_id;
  }
  req.body.role = role?.employee;
  req.body.is_email_verified = true;
  const result: TEmployee = await employeeService.createEmployeeDB(req.body, creator_id);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Employee created successfully.",
    data: result,
  });

  await PurchasePlanModel.findOneAndUpdate(
    { company_id: result.company_id },
    { $inc: { employee_limit: -1 } },
    { new: true },
  );

  const totalEmployee = await EmployeeModel.countDocuments({ company_id: result.company_id });
  await EmployeeModel.findByIdAndUpdate(
    result._id,
    { employeeId: totalEmployee + 1 },
    { new: true },
  );

  const findCompany: IUser = await UserModel.findById(result.company_id).populate("company");
  if (findCompany?.company && result) {
    const company = findCompany.company as TCompany;
    const payload: TNotification = {
      notify_to: role.super_admin,
      sender_id: [creator_id],
      title: "New Employee Created",
      target_id: [company.collaborator_id as Types.ObjectId, result.branch_id as Types.ObjectId],
      details: `A new employee, ${result.name} , has been added to  ${company.name}.`,
    };
    await notifucationService.createNotificationDB(payload);
  }

  const getCompaniesUser = await UserModel.find({ company: findCompanyOrBranch.company });

  const companyOwnerIds = getCompaniesUser.map((owner) => owner._id.toString());

  console.log(companyOwnerIds);
  console.log(result.user_id);
  console.log(typeof result.user_id);

  await ensureConversationsForEmployee(
    result.user_id,
    result.company_id,
    result.branch_id,
    getCompaniesUser,
  );

  // const conversations = await ensureConversationsForEmployee(
  //   employee_id,
  //   company_id,
  //   branch_id,
  //   userIds
  // );
});

const myEmployees = catchAsync(async (req: Request, res: Response) => {
  let company_id = req.user._id;
  const user = req.user;
  // let branch_id =''
  logger.info(`Requested by ${JSON.stringify(user)}`);
  let results;
  if (user.role === role.super_admin && req.params.id) {
    company_id = req.params.id;
    results = await employeeService.myEmployeesDB(req.query, company_id);
  } else {
    results = await employeeService.myEmployeesDB(req.query, company_id);
  }
  if (user.role === "branch") {
    results = await employeeService.myEmployeesDB(req.query, company_id);
  }
  if (user.role === role.inspector) {
    results = await employeeService.myEmployeesDB(req.query, user.company_id);
  }
  res.status(200).json({
    statusCode: httpStatus.OK,
    success: true,
    message: "Employees list retrieved successfully",
    pagination: results.pagination,
    data: results.employees,
    totalEmployees: results.totalEmployees,
  });
});
const updateEmployee = catchAsync(async (req: Request, res: Response) => {
  const employeeId = req.params.id;
  if (!req.user) {
    throw new AppError(400, "company id not provided!");
  }
  // const company_id = user?._id?.toString();
  if (!employeeId) {
    throw new AppError(400, "Employee id not provided!");
  }
  const results = await employeeService.updateEmployeeInfo(employeeId, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Employees  list retrieved successfully",
    pagination: results.pagination,
    data: { totalEmployees: results.totalEmployees, employees: results.employees },
  });
});
const getEmployeeRecordsById = catchAsync(async (req: Request, res: Response) => {
  const employeeUserId = req.params.id;
  const query = req.query;
  if (!employeeUserId) {
    throw new AppError(400, "Employee is required!");
  }
  const monthInfo = (query.month as string) || Number(new Date().getMonth().toString()) + 1;
  const year = (query.year as string) || new Date().getFullYear().toString();
  if (!monthInfo) {
    throw new AppError(400, "Month is required!");
  }
  const results = await employeeService.getEmployeesById({
    employeeUserId,
    month: monthInfo,
    year: Number(year),
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Employee retrieved successfully",
    // pagination: results.pagination,
    data: results,
  });
});
export const employeeController = {
  createEmployee,
  myEmployees,
  getEmployeeRecordsById,
  updateEmployee,
  createEmployeeWithConversation,
};
