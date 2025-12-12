/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Request, Response } from "express";
import httpStatus from "http-status";

import { role } from "./../../../utils/role";
import { LeaveModel } from "./laveBalace.model";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
// import { LeaveRequestModel } from "../leaveRequest/leaveRequest.model";
import { leaveRequestService } from "../leaveRequest/leaveRequest.service";
import { UserModel } from "../../basic_modules/user/user.model";
import { IUser } from "../../basic_modules/user/user.interface";

const createLeaves = catchAsync(async (req: any, res) => {
  const creator_id = req.user._id;
  const result = await LeaveModel.create({ ...req.body, company_id: creator_id });
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Leaves  created successfully.",
    data: result,
  });
});
const companyLeaves = catchAsync(async (req: any, res) => {
  const creator_id = req.user._id;
  console.log(creator_id);

  const result = await LeaveModel.find({ company_id: creator_id });
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: " companyes all leaves .",
    data: result,
  });
});

const updateLeave = catchAsync(async (req: any, res) => {
  const creator_id = req.user._id;
  const { id } = req.params;
  const updateData = req.body;
  const result = await LeaveModel.findOneAndUpdate(
    { _id: id, company_id: creator_id },
    updateData,
    { new: true },
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Leave updated successfully.",
    data: result,
  });
});

const deleteLeave = catchAsync(async (req: any, res) => {
  const creator_id = req.user._id;
  const { id } = req.params;
  const result = await LeaveModel.findOneAndDelete({ _id: id, company_id: creator_id });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Leave deleted successfully.",
    data: result,
  });
});
const individualLeaveSummary = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  let user_id = req.user._id
  console.log(user);

  let company_id = req.user.company_id
  console.log(company_id);

  if (user.role === role.company_owner) {
    user_id = req.query.user_id as unknown as string;
    if (!user_id) {
      throw new AppError(httpStatus.BAD_REQUEST, "User ID is required");
    }
    company_id = req.user._id as unknown as string;
  } else if (user.role === role.branch) {
    user_id = req.query.user_id as unknown as string;
    if (!user_id) {
      throw new AppError(httpStatus.BAD_REQUEST, "User ID is required");
    }
    company_id = req.user.branch.company_id as unknown as string;
  } else if (user.role === role.employee) {
    company_id = req.user.company_id
  } else {
    const userInfo = await UserModel.findById(req.query.user_id) as IUser;
    user_id = req.query.user_id as unknown as string;
    company_id = userInfo.company_id
  }
  let year = Number(req.query.year);
  if (typeof year !== "number" || isNaN(year)) {
    throw new AppError(httpStatus.BAD_REQUEST, "Year must be a valid number");
  }
  if (!year) {
    year = Number(new Date().getFullYear()) as unknown as number;
  }
  // year = Number(year) || new Date().getFullYear() as unk;
  console.log(user_id, company_id, year);
  const leaveSummary = await leaveRequestService.myLeaves({ user_id, company_id, year });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Leave summary fetched successfully.",
    data: leaveSummary,
  });
});

export const leavesController = {
  createLeaves,
  companyLeaves,
  updateLeave,
  deleteLeave,
  individualLeaveSummary,
};
