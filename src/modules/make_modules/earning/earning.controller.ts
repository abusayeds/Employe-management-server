/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Request, Response } from "express";
import httpStatus from "http-status";

import { EarningModel } from "./earning.model";
import { earningService } from "./earning.service";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";

const getEarningHistory = catchAsync(async (req: any, res) => {
  const id = req.user._id;
  const role = req.user?.role;
  const result = await earningService.getEarningHistoryDB(id, role, req.query);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Event or Holiday updated successfully.",
    pagination: result.pagination,
    data: result.data,
  });
});

const getCollaboratorEarningHistory = catchAsync(async (req: any, res) => {
  const id = req.user._id;
  const role = req.user?.role;
  const result = await earningService.getCollaboratorEarningHistoryDB(id, role, req.query);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Collaborator earning fetched successfully",
    pagination: result.pagination,
    data: result.data,
  });
});

const getCollaboratorTransaction = async (req: Request, res: Response) => {
  const user = req.user;
  const userId = user.id;

  const getHistory = await EarningModel.find({ collaborator_id: userId, role: "collaborator" });

  if (getHistory.length === 0 || !getHistory) {
    return sendResponse(res, {
      statusCode: 404,
      success: false,
      message: "History not found",
      data: getHistory,
    });
  }

  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Transaction history reterive successfully",
    data: getHistory,
  });
};

export const earniongController = {
  getEarningHistory,
  getCollaboratorEarningHistory,
  getCollaboratorTransaction,
};
