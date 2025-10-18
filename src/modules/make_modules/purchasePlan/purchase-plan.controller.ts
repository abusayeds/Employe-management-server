import httpStatus from "http-status";
import type { Types } from "mongoose";
import { ObjectId } from "mongoose";

import type { TPurchasePlan } from "./purchase-plan.interface";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { paymentController } from "../../basic_modules/payment/payment.controller";
import { SubscriptionNames } from "../../basic_modules/subscription/subscription.interface";
import type { TSubscription } from "../../basic_modules/subscription/subscription.interface";
import SubscriptionModel from "../../basic_modules/subscription/subscription.model";
import { CompanyModel } from "../company/company.model";
import type { TTransaction } from "../transaction/transaction.interface";
import { TransactionModel } from "../transaction/transaction.model";

export const validMonths = [30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const purchasePlan = catchAsync(async (req: any, res) => {
  const company_id = req.user._id;
  const { subs_id } = req.params;
  const findSubs: TSubscription | null = await SubscriptionModel.findById(subs_id);
  if (!req.body.totalPrice) {
    throw new AppError(httpStatus.BAD_REQUEST, "Total price is required");
  }
  const { extraBranch, extraEmployee, extraMonth } = req.body;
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
  const totalEmployee = Number(findSubs.employee_limit) + Number(extraEmployee || 0);
  const extraEmployeePrice = Number((findSubs.per_employee_price || 0) * (extraEmployee || 0));
  const totalMonth = Number(extraMonth / 30 + findSubs.duration / 30);
  const totalMonthPrice = Number(findSubs.price * totalMonth);
  const totalAmount = Number(extraBranchPrice + extraEmployeePrice + totalMonthPrice);

  // if (totalAmount !== req.body.totalPrice) {
  //     throw new AppError(httpStatus.BAD_REQUEST, "please provide valid total amount")
  // }
  const purchasePlanData: TPurchasePlan = {
    company_id: company_id,
    name: findSubs.name,
    price: totalAmount,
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
  const result = await paymentController.paymentCheckoutSession(purchasePlanData);

  console.log(company_id);
  console.log(req.user);

  const getCollaborator = await CompanyModel.findOne({ user_id: company_id });
  console.log(getCollaborator);
  console.log(getCollaborator?.collaborator_id);
  const transactionPayload: TTransaction = {
    collaboratorId: getCollaborator?.collaborator_id as Types.ObjectId,
    companyId: getCollaborator?._id as Types.ObjectId,
    subscriptionId: subs_id as Types.ObjectId,
  };
  const updateTransaction = await TransactionModel.insertOne(transactionPayload);

  console.log(updateTransaction);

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
