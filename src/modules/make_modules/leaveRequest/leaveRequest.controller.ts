/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { TLeaveRequest } from "./leaveRequest.interface";
import { leaveRequestService } from "./leaveRequest.service";

const dateRegex = /^(0[1-9]|1[0-2])\/([0-2][1-9]|3[01])\/\d{4}$/;
const isValidDate = (date: Date): boolean => dateRegex.test(date as any);
const calculateDaysBetween = (startDate: Date, endDate: Date): number => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 3600 * 24));
    return diffDays;
};

const createLeavesRequest = catchAsync(async (req: any, res) => {
    const creator_id = req.user._id
    const leave_id = req.params.leave_id
    const payload: TLeaveRequest = req.body

    if (!payload.start_date || !payload.end_date) {
        throw new AppError(httpStatus.BAD_REQUEST, "Please provide both start_date and end_date.");
    }

    if (!isValidDate(payload.start_date) || !isValidDate(payload.end_date)) {
        throw new AppError(httpStatus.BAD_REQUEST, "Invalid date format. Please use MM/DD/YYYY.");
    }

    const startDate = new Date(payload.start_date);
    const endDate = new Date(payload.end_date);

    if (startDate > endDate) {
        throw new AppError(httpStatus.BAD_REQUEST, "Start date cannot be after end date.");
    }
    const daysCount = Number(calculateDaysBetween(payload.start_date, payload.end_date))

    const result = await leaveRequestService.createLeaveRequestDB(req.body, creator_id, leave_id, daysCount)
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Leaves  Request send successfully.",
        data: result
    });
});

export const leavesRequestController = {
    createLeavesRequest
}