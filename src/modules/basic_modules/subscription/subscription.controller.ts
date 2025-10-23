import { sub } from "date-fns";
import type { Request } from "express";
import httpStatus from "http-status";

import type { TSubscription } from "./subscription.interface";
import SubscriptionModel from "./subscription.model";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { validMonths } from "../../make_modules/purchasePlan/purchase-plan.controller";

const allSubscriptions = catchAsync(async (req: Request, res) => {
  // console.log("all subscription", req.user);
  const allSubscriptions = await SubscriptionModel.find();
  // console.log(allSubscriptions);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "All subscriptions fetched successfully",
    data: allSubscriptions,
  });
});
const getSingleSubscription = catchAsync(async (req, res) => {
  const subscriptionId = req.params.id;
  if (!subscriptionId) {
    throw new AppError(httpStatus.BAD_REQUEST, "Subscription ID is required");
  }
  const allSubscriptions = await SubscriptionModel.findOne({ _id: subscriptionId });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "subscriptions fetched successfully",
    data: allSubscriptions,
  });
});

const updateSubscription = catchAsync(async (req, res) => {
  const subscriptionId = req.params.id;
  if (!subscriptionId) {
    throw new AppError(httpStatus.BAD_REQUEST, "Subscription ID is required");
  }
  const updateData: TSubscription = req.body;
  // console.log(updateData);
  if (updateData.duration && !validMonths.includes(updateData.duration)) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Invalid month value. Please select a valid month (30, 60, 90, 120, 150, 180, ..., 360).",
    );
  }
  const result = await SubscriptionModel.findByIdAndUpdate(subscriptionId, updateData, {
    new: true,
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Subscription updated successfully",
    data: result,
  });
});

export const subscriptionController = {
  allSubscriptions,
  updateSubscription,
  getSingleSubscription,
};
