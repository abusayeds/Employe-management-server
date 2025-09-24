/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import { Types } from "mongoose";
import catchAsync from "../../../utils/catchAsync";
import { role } from "../../../utils/role";
import sendResponse from "../../../utils/sendResponse";
import { TNotification } from "../../basic_modules/notifications/notification.interface";
import { notifucationService } from "../../basic_modules/notifications/notification.service";
import { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { TCompany } from "../company/company.inteface";
import { TAnnouncement } from "./announcement.interface";
import { announcementService } from "./announcement.service";

const createAnnouncement = catchAsync(async (req: any, res) => {
    const creator_id = req.user._id
    const result: TAnnouncement = await announcementService.createAnnouncementDB(req.body, creator_id)
    const findCompany: IUser = await UserModel.findById(result.company_id).populate("company")
    const company = findCompany.company as TCompany
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Announcement  created successfully ",
        data: result
    });
    const payload: TNotification = {
        sender_id: [creator_id],
        notify_to: role.employee,
        title: `An announcement is coming from ${company.name}`,
        company_id: result.company_id as Types.ObjectId || null,
        details: result.title
    }
    await notifucationService.createNotificationDB(payload)

});
const allAnnouncement = catchAsync(async (req: any, res) => {
    const company_id = req.user._id
    const userRole = req.user.role
    const result = await announcementService.allAnnouncementDB(company_id, userRole, req.query)
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "All  announcement  get successfully ",
        pagination: result.pagination,
        data: result.announcement
    });

});

export const announcementController = {
    createAnnouncement,
    allAnnouncement
}