/* eslint-disable @typescript-eslint/no-explicit-any */

import type { Request, Response } from "express";
import httpStatus from "http-status";

import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { branchService } from "../branch/branch.service";
import { CollaboratorService } from "../collaborator/collaborator.service";
import { companyService } from "../company/company.service";
import { superAdminService } from "../super-admin/super-admin.service";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const dashboard = catchAsync(async (req: Request, res: Response) => {
  // console.log(req.user);
  console.log(req.user);
  let result = null;
  const year = Number(req.query.year) || new Date().getFullYear();
  if (req.user.role === "collaborator" && req.user._id) {
    console.log("Collaborator");
    result = await CollaboratorService.getCollaboratorSummary({
      collaborator_id: req.user._id?.toString(),
      year,
    });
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
