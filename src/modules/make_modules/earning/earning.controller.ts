/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Request, Response } from "express";
import httpStatus from "http-status";

import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { CollaboratorModel } from "../collaborator/collaborator.model";
import { EarningModel } from "./earning.model";
import { earningService } from "./earning.service";
import queryBuilder from "../../../builder/queryBuilder";
import { WithdrawModel } from "../withdraw/withdraw.model";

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
  const currentPage = Number(req.query?.page) || 1;
  const limit = Number(req.query?.limit) || 10;
  const allEarning = await EarningModel.find({ collaborator_id: user_id, });
  const allWithdraw = await WithdrawModel.find({ collaborator_id: user_id, status: { $ne: "rejected" } });
  const allEarningQuery = new queryBuilder(WithdrawModel.find({ collaborator_id: user_id, }).populate('collaborator_id'), req.query).sort()
  const { totalData } = await allEarningQuery.paginate(WithdrawModel.find({ collaborator_id: user_id, }));
  const allTransaction = await allEarningQuery.modelQuery.exec();
  const pagination = allEarningQuery.calculatePagination({
    totalData,
    currentPage,
    limit,
  });

  const totalAmount = allEarning.reduce((acc: number, earning: any) => acc + (earning.amount || 0), 0,) - allWithdraw.reduce((acc: number, withdraw: any) => acc + (withdraw.amount || 0), 0);
  // const getHistory = await EarningModel.aggregate([
  //   {
  //     $match: {
  //       collaborator_id: user_id,
  //       role: "collaborator",
  //       payment_status: "paid",
  //     },
  //   },
  //   {
  //     $lookup: {
  //       from: "collaborators",
  //       localField: "collaborator_id",
  //       foreignField: "_id",
  //       as: "collaboratorInfo",
  //     },
  //   },
  //   { $unwind: "$collaboratorInfo" },
  //   {
  //     $addFields: {
  //       commission_range: "$collaboratorInfo.commission_range",
  //     },
  //   },
  //   {
  //     $project: {
  //       collaboratorInfo: 0,
  //       __v: 0,
  //     },
  //   },
  // ]);

  // if (!getHistory) {
  //   return sendResponse(res, {
  //     statusCode: 400,
  //     success: false,
  //     message: "History not found",
  //     data: null,
  //   });
  // }

  // const getBalanceFromEarning = await EarningModel.aggregate([
  //   {
  //     $match: {
  //       collaborator_id: user_id,
  //       role: "collaborator",
  //       payment_status: "paid",
  //     },
  //   },
  //   {
  //     $group: {
  //       _id: null,
  //       totalAmount: { $sum: "$amount" },
  //     },
  //   },
  // ]);
  // console.log("=========>>>", getBalanceFromEarning);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Transaction history retrieved successfully",
    pagination: pagination,
    data: { allTransaction, totalAmount },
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
  console.log("===========", getBalance);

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
