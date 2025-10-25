/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Request, Response } from "express";
import httpStatus from "http-status";

import { EarningModel } from "./earning.model";
import { earningService } from "./earning.service";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { CollaboratorModel } from "../collaborator/collaborator.model";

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
  const user_id = user.id;

  const getCollaborator = await CollaboratorModel.findOne({ user_id });
  console.log(getCollaborator);
  const getHistory = await EarningModel.aggregate([
    {
      $match: {
        collaborator_id: getCollaborator?._id,
        role: "collaborator",
        payment_status: "paid",
      },
    },
    {
      $lookup: {
        from: "collaborators",
        localField: "collaborator_id",
        foreignField: "_id",
        as: "collaboratorInfo",
      },
    },
    { $unwind: "$collaboratorInfo" },
    {
      $addFields: {
        commission_range: "$collaboratorInfo.commission_range",
      },
    },
    {
      $project: {
        collaboratorInfo: 0, // hide the full collaborator object if not needed
        __v: 0,
      },
    },
  ]);

  if (!getHistory) {
    return sendResponse(res, {
      statusCode: 400,
      success: false,
      message: "History not found",
      data: null,
    });
  }

  const getBalanceFromEarning = await EarningModel.aggregate([
    {
      $match: {
        collaborator_id: getCollaborator?._id,
        role: "collaborator",
        payment_status: "paid",
      },
    },
    {
      $group: {
        _id: null,
        totalAmount: { $sum: "$amount" },
      },
    },
  ]);

  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Transaction history reterive successfully",
    data: { getHistory, getBalanceFromEarning },
  });
};

const mybalance = async (req: Request, res: Response) => {
  const user = req.user;
  const user_id = user.id;

  const getCollaborator = await CollaboratorModel.findOne({ user_id });

  const getBalanceFromEarning = await EarningModel.aggregate([
    {
      $match: {
        collaborator_id: getCollaborator?._id,
        role: "collaborator",
      },
    },
    {
      $group: {
        _id: null,
        totalAmount: { $sum: "$amount" },
      },
    },
  ]);

  const getBalance = getBalanceFromEarning[0] || { totalAmount: 0 };
  console.log(getBalance);

  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Total Balance reterive successfully",
    data: getBalance,
  });
};

export const earniongController = {
  getEarningHistory,
  getCollaboratorEarningHistory,
  getCollaboratorTransaction,
  mybalance,
};
