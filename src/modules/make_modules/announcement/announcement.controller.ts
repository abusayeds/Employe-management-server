/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import { Types } from "mongoose";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { TNotification } from "../../basic_modules/notifications/notification.interface";
import { notifucationService } from "../../basic_modules/notifications/notification.service";
import { TAnnouncement } from "./announcement.interface";
import { announcementService } from "./announcement.service";

const createAnnouncement = catchAsync(async (req: any, res) => {
    const creator_id = req.user._id
    const result: TAnnouncement = await announcementService.createAnnouncementDB(req.body, creator_id)
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Announcement  created successfully ",
        data: result
    });

    const payload: TNotification = {
        sender_id: [creator_id],
        title: result.title,
        target_id: result.company_id as Types.ObjectId || null,
        details: result.
    }
    await notifucationService.createNotificationDB(payload)

});

export const announcementController = {
    createAnnouncement
}