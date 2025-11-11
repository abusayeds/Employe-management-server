// withdraw.controller.ts
// eslint-disable-next-line @typescript-eslint/no-explicit-any
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-var-requires */
//  @typescript-eslint/no-var-requires
import type { Request, Response } from "express";
import httpStatus from "http-status";
import { Types } from "mongoose";
import queryBuilder from "../../../builder/queryBuilder";
import { STRIPE_SECRET_KEY } from "../../../config";
import AppError from "../../../errors/AppError";
import sendResponse from "../../../utils/sendResponse";
import { UserModel } from "../../basic_modules/user/user.model";
import { TCollaborator } from "../collaborator/collaborator.interface";
import { CollaboratorModel } from "../collaborator/collaborator.model";
import { TWithdraw } from "./withdraw.interface";
import { WithdrawModel } from "./withdraw.model";
import { addWithdrawToDb } from "./withdraw.service";
// eslint-disable-next-line no-undef
export const stripe = require("stripe")(STRIPE_SECRET_KEY);

export const requestWithdraw = async (req: Request, res: Response) => {
  const { return_url, refresh_url } = req.body;
  try {
    const collaborator_id = req.user._id;
    const user = await UserModel.findById(collaborator_id)
    let collaborator = await CollaboratorModel.findById(user.collaborator) as TCollaborator as any;

    if (!collaborator) {
      throw new AppError(httpStatus.NOT_FOUND, "Collaborator not found");
    }

    if (!collaborator?.accountInfo) {
      const account = await stripe.accounts.create({ type: 'express', email: user?.email, });
      collaborator = await CollaboratorModel.findOneAndUpdate(
        { _id: user.collaborator },
        { accountInfo: account.id },
        { new: true }
      );
      const accountInfo = await stripe.accounts.retrieve(collaborator.accountInfo);

      if (!accountInfo.capabilities || accountInfo.capabilities.transfers !== 'active') {
        const accountLink = await stripe.accountLinks.create({
          account: collaborator.accountInfo,
          refresh_url: refresh_url,
          return_url: return_url,
          type: 'account_onboarding',
        });

        return res.status(201).json({
          success: true,
          message: "Please set up stripe account to proceed with withdrawal",
          data: {
            url: accountLink.url
          }
        });
      }
    } else {
      const accountInfo = await stripe.accounts.retrieve(collaborator.accountInfo);
      const { withdrawAmount } = req.body;
      // const allEarning = await EarningModel.find({ collaborator_id: collaborator_id});
      // const allWithdraw = await WithdrawModel.find({ collaborator_id: collaborator_id, status: "approved" });
      // const totalAmount = allEarning.reduce((acc: number, earning: any) => acc + (earning.amount || 0), 0) - allWithdraw.reduce((acc: number, withdraw: any) => acc + (withdraw.amount || 0), 0);

      // if (totalAmount < withdrawAmount) {
      //   throw new AppError(httpStatus.BAD_REQUEST, `Insufficient balance. Available balance: ${totalAmount}`);
      // }

      const withdrawPayload: TWithdraw = {
        collaborator_id: collaborator_id as Types.ObjectId,
        amount: withdrawAmount,
        status: "pending",
        transactionId: accountInfo.id
      };

      await addWithdrawToDb(withdrawPayload);

      return res.status(201).json({
        success: true,
        message: "Withdrawal request submitted successfully",
        data: ''
      });
    }
  } catch (error) {
    // Properly handle the error here
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
        data: ''
      });
    }
    // If it's any other error, handle it
    console.error(error); // Log the error for debugging purposes
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "An unexpected error occurred",
      data: ''
    });
  }
};



export const getWithdrawList = async (req: Request, res: Response) => {
  try {
    const withDrawsQuery = new queryBuilder(WithdrawModel.find().populate([
      {
        path: 'collaborator_id',
        populate: {
          path: 'collaborator',
          select: 'accountInfo'
        }
      },
    ]), req.query).sort();
    const { totalData } = await withDrawsQuery.paginate(WithdrawModel.find());
    const allWithdraws = await withDrawsQuery.modelQuery.exec();
    const pagination = withDrawsQuery.calculatePagination({
      totalData,
      currentPage: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
    });

    const result = allWithdraws.map((withdraw: TWithdraw) => ({
      _id: withdraw._id,
      earning_id: withdraw?.earning_id,
      status: withdraw?.status,
      collaborator_id: withdraw?.collaborator_id,
      amount: withdraw.amount,
      accountId: withdraw?.transactionId,
      createdAt: withdraw.createdAt,
    }));
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Withdraws fetched successfully",
      pagination,
      data: result,
    });
  } catch (error) {
    console.error("Error fetching withdraws:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve withdraws",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
export const adminPayByCollaborator = async (req: Request, res: Response) => {
  try {
    const { status, _id, accountId } = req.body;

    const accountInfo = await stripe.accounts.retrieve(accountId);
    if (!accountInfo.capabilities || accountInfo.capabilities.transfers !== 'active') {
      throw new AppError(httpStatus.BAD_REQUEST, "Get bank information from Collaborator");
    }

    const withdrawRecord = await WithdrawModel.findById(_id) as TWithdraw;

    if (!withdrawRecord) {
      throw new AppError(httpStatus.NOT_FOUND, "Withdraw record not found");
    }

    if (status !== "approved" && status !== "rejected") {
      throw new AppError(httpStatus.BAD_REQUEST, "Invalid status value, must be 'approved' or 'rejected'");
    }

    if (status === "approved" || status === "rejected") {
      // Stripe transfer logic here
      await stripe.transfers.create({
        amount: withdrawRecord.amount * 100, // Stripe expects the amount in cents
        currency: 'usd',
        destination: accountId,
        description: 'Payment for completed project',
      });

      // Update the withdraw record status
      const result = await WithdrawModel.findOneAndUpdate(
        { _id: _id },
        { status: status },
        { new: true }
      );

      // Send response back to the client
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: `Withdraw ${status}`,
        data: result,
      });
    }
  } catch (error) {
    // Proper error handling
    console.error("Error occurred:", error); // Log the error for debugging

    // Check if it's an AppError and send the appropriate response
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
        data: ''
      });
    }

    // For unexpected errors, send an internal server error response
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "An unexpected error occurred.",
      data: ''
    });
  }
};

