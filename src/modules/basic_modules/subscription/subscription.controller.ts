import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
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