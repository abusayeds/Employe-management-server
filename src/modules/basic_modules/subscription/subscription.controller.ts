import httpStatus from "http-status";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { validMonths } from "../../make_modules/purchasePlan/purchase-plan.controller";
import { TSubscription } from "./subscription.interface";
import SubscriptionModel from './subscription.model';

const allSubscriptions = catchAsync(async (req, res) => {
    const allSubscriptions = await SubscriptionModel.find()
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "All subscriptions fetched successfully",
        data: allSubscriptions,
    });
});

const updateSubscription = catchAsync(async (req, res) => {
    const subscriptionId = req.params.id;
    const updateData: TSubscription = req.body;
    if (updateData.duration && !validMonths.includes(updateData.duration)) {
        throw new AppError(httpStatus.BAD_REQUEST, 'Invalid month value. Please select a valid month (30, 60, 90, 120, 150, 180, ..., 360).');
    }
    const result = await SubscriptionModel.findByIdAndUpdate(subscriptionId, updateData, { new: true });
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Subscription updated successfully",
        data: result,
    });
});

export const subscriptionController = {
    allSubscriptions, updateSubscription
}