import type { Request, Response } from "express";
import httpStatus from "http-status";
import { Types } from "mongoose";

import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { paymentController } from "../../basic_modules/payment/payment.controller";
import type { TSubscription } from "../../basic_modules/subscription/subscription.interface";
import { SubscriptionNames } from "../../basic_modules/subscription/subscription.interface";
import SubscriptionModel from "../../basic_modules/subscription/subscription.model";
import { CompanyModel } from "../company/company.model";
import type { TTransaction } from "../transaction/transaction.interface";
import { TransactionModel } from "../transaction/transaction.model";
import type { TPurchasePlan } from "./purchase-plan.interface";

export const validMonths = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const purchasePlan = catchAsync(async (req: Request, res: Response) => {
  const company_id = req.user._id;
  const { subs_id } = req.params;
  const findSubs: TSubscription | null = await SubscriptionModel.findById(subs_id);
  const { extraBranch, extraEmployee, extraMonth, successUrl, cancelUrl } = req.body;
  if (
    SubscriptionNames.Business_Plan === findSubs?.name ||
    SubscriptionNames.Basic_Plan === findSubs?.name
  ) {
    if (extraBranch) {
      throw new AppError(httpStatus.BAD_REQUEST, "Extra branch not applicable for this plan");
    }
  }
  if (extraMonth && !validMonths.includes(extraMonth)) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Invalid month value. Please select a valid month (30, 60, 90, 120, 150, 180, ..., 360).",
    );
  }
  if (!findSubs) {
    throw new AppError(httpStatus.NOT_FOUND, "Subscription plan not found");
  }

  const extraBranchPrice = Number((findSubs.per_branch_price || 0) * (extraBranch || 0));
  console.log("Extra Branch Price:", extraBranchPrice);
  const totalEmployee = Number(findSubs.employee_limit) + Number(extraEmployee || 0);
  console.log("Total Employee Limit:", totalEmployee);
  const extraEmployeePrice = Number((findSubs.per_employee_price || 0) * (extraEmployee || 0));
  console.log("Extra Employee Price:", extraEmployeePrice);
  // if(extr)
  const totalMonth = Number(extraMonth / 30 + findSubs.duration / 30);
  console.log("Total Month:", totalMonth);
  const totalMonthPrice = Number(findSubs.price * totalMonth);
  console.log("Total Month Price:", totalMonthPrice);
  const totalAmount = Number(extraBranchPrice + extraEmployeePrice + totalMonthPrice);
  // const stripeCharge = Number((totalAmount * 2.9) / 100 + 0.3);
  // // console.log("stripe charge", stripeCharge);
  // const totalPayableAmount = Number(totalAmount + stripeCharge);
  console.log(totalAmount);

  if (totalAmount !== req.body.totalPrice) {
    throw new AppError(httpStatus.BAD_REQUEST, "please provide valid total amount")
  }
  const purchasePlanData: TPurchasePlan = {
    company_id: company_id,
    name: findSubs.name,
    price: Math.ceil(totalAmount),
    duration: totalMonth * 30,
    employee_limit: totalEmployee,
    isCheckInAvailable: findSubs.isCheckInAvailable,
    isNotificationAvailable: findSubs.isNotificationAvailable,
    isUserManagementAvailable: findSubs.isUserManagementAvailable,
    isChatAvailable: findSubs.isChatAvailable,
    isCalendarAvailable: findSubs.isCalendarAvailable,
    isGeolocationAvailable: findSubs.isGeolocationAvailable,
    isCustomizationAvailable: findSubs.isCustomizationAvailable,
    isBranchAvailable: findSubs.isBranchAvailable,
    expiredDate: new Date(new Date().setDate(new Date().getDate() + totalMonth * 30)),
  };
  purchasePlanData.successUrl = successUrl;
  purchasePlanData.cancelUrl = cancelUrl;
  const result = await paymentController.paymentCheckoutSession(purchasePlanData);

  const getCollaborator = await CompanyModel.findOne({ user_id: company_id });
  const transactionPayload: TTransaction = {
    collaboratorId: getCollaborator?.collaborator_id as Types.ObjectId,
    companyId: getCollaborator?._id as Types.ObjectId,
    subscriptionId: new Types.ObjectId(subs_id),
  };
  await TransactionModel.insertOne(transactionPayload);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Payment session created successfully",
    data: result,
  });
});

export const purchasePlanController = {
  purchasePlan,
};
