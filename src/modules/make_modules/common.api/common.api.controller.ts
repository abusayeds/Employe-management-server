import { role } from './../../../utils/role';
/* eslint-disable @typescript-eslint/no-explicit-any */

import type { Request, Response } from "express";
import httpStatus from "http-status";

import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { branchController } from "../branch/branch.controller";
import { branchService } from "../branch/branch.service";
import { CollaboratorService } from "../collaborator/collaborator.service";
import { companyController } from "../company/company.controller";
import { companyService } from "../company/company.service";
import { superAdminService } from "../super-admin/super-admin.service";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const dashboard = catchAsync(async (req: Request, res: Response) => {
  let result = null;
  const year = Number(req.query.year) || Number(new Date().getFullYear()) + 1;
  const dateRange = Number(req.query.range) || 30;
  if (req.user.role === "collaborator" && req.user._id) {
    result = await CollaboratorService.getCollaboratorSummary({ collaborator_id: req.user._id?.toString(), year, });
  } else if (req.user.role === "company_owner" && req.user._id) {
    // result = await CollaboratorService.getCollaboratorSummary({
    result = await companyController.dashboardCompany(req.user._id.toString(), dateRange);
  } else if (req.user.role === role.inspector && req.user._id) {
    result = await companyController.inspectorDashboard(req.user._id.toString(),);
  }
  else if (req.user.role === "branch" && req.user._id) {
    result = await branchController.branchStats(req.user._id.toString(), dateRange, req.user);
  } else {
    result = await superAdminService.superAdminDashboardDB(year);
  }
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: result.message,
    data: result.data,
  });
});

const companyList = catchAsync(async (req: any, res) => {
  const userRole = req.user?.role;
  const user_id = req.user?._id;
  const result = await companyService.companyListDB(user_id, userRole, req.query);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Get all companies",
    pagination: result.pagination,
    data: result.companylist,
  });
});

const companyDetails = catchAsync(async (req, res) => {
  const { company_id } = req.params;
  const result = await companyService.companyDetailsDB(company_id, req.query);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Get all company details ",
    data: result,
  });
});
const branchDetails = catchAsync(async (req, res) => {
  const { branch_id } = req.params;
  const result = await branchService.branchDetailsDB(branch_id, req.query);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Get all branch details ",
    data: result,
  });
});

export const commonController = {
  dashboard,
  companyList,
  companyDetails,
  branchDetails,
};
