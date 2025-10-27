/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import type { Types } from "mongoose";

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
import type { TCompany } from "../company/company.inteface";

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
};
