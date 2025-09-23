/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { TNotification } from "../../basic_modules/notifications/notification.interface";
import { notifucationService } from "../../basic_modules/notifications/notification.service";
import { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { TEmployee } from "../employee/employee.interface";
import { TLeaveRequest } from "./leaveRequest.interface";
import { leaveRequestService } from "./leaveRequest.service";
const isValidDate = (date: Date): boolean => {
    return date instanceof Date && !isNaN(date.getTime());
};
const calculateDaysBetween = (startDate: Date, endDate: Date): number => {
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    return Math.ceil(diffTime / (1000 * 3600 * 24));
};

const createLeavesRequest = catchAsync(async (req: any, res) => {
    const creator_id = req.user._id;
    const leave_id = req.params.leave_id;
    const payload: TLeaveRequest = req.body;

    if (!payload.start_date || !payload.end_date) {
        throw new AppError(
            httpStatus.BAD_REQUEST,
            "Please provide both start_date and end_date."
        );
    }

    const startDate = new Date(payload.start_date);
    const endDate = new Date(payload.end_date);

    if (!isValidDate(startDate) || !isValidDate(endDate)) {
        throw new AppError(
            httpStatus.BAD_REQUEST,
            "Invalid date. Please provide a valid date format."
        );
    }
    if (startDate > endDate) {
        throw new AppError(
            httpStatus.BAD_REQUEST,
            "Start date cannot be after end date."
        );
    }
    const daysCount = calculateDaysBetween(startDate, endDate);

    const result: TLeaveRequest = await leaveRequestService.createLeaveRequestDB(
        req.body,
        creator_id,
        leave_id,
        daysCount
    );

    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Leave request sent successfully.",
        data: result,
    });

    const user: IUser | null = await UserModel.findById(creator_id).populate("employee")
    const employee = user?.employee as TEmployee
    const notificationPayload: TNotification = {
        title: `${employee.name} sent a ${result.type} leave request.`,
        sender_id: creator_id,
        target_id: [result.company_id, result.branch_id]
    }
    console.log(notificationPayload);

    await notifucationService.createNotificationDB(notificationPayload)
});

export const leavesRequestController = {
    createLeavesRequest,
};
