/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { announcementService } from "./announcement.service";

const createAnnouncement = catchAsync(async (req: any, res) => {
    const creator_id = req.user._id
    const result = await announcementService.createAnnouncementDB(req.body, creator_id)
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Announcement  created successfully ",
        data: result
    });
});

export const announcementController = {
    createAnnouncement
}