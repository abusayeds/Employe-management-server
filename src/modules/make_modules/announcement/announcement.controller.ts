import { lchown } from "fs";

import httpStatus from "http-status";

import { role } from "./../../../utils/role";
/* eslint-disable @typescript-eslint/no-explicit-any */

import type { TAnnouncement } from "./announcement.interface";
import { announcementService } from "./announcement.service";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import type { TNotification } from "../../basic_modules/notifications/notification.interface";
import { notifucationService } from "../../basic_modules/notifications/notification.service";
import type { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import type { TCompany } from "../company/company.inteface";

const createAnnouncement = catchAsync(async (req: any, res) => {
  const creator_id = req.user._id;
  const user = req.user;
  // console.log(user);
  let result;
  // let parentsInfo;
  let company;
  if (user.role === role.branch) {
    result = await announcementService.createAnnouncementDB(req.body, creator_id, user);
    console.log("Loggine");
    // parentsInfo = await UserModel.findOne({ branch: creator_id }).populate("branch");

    company = user.branch;
  } else {
    result = await announcementService.createAnnouncementDB(req.body, creator_id, user);
    // parentsInfo = await UserModel.findById(result.company_id).populate("company");
    company = user.company;
    console.log("Loggine 2");
  }
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Announcement  created successfully ",
    data: result,
  });
  const payload: TNotification = {
    sender_id: [creator_id],
    notify_to: role.employee,
    title: `An announcement is coming from ${company.name}`,
    company_id: result.company_id || null,
    details: result.title,
  };
  await notifucationService.createNotificationDB(payload);
});
const allAnnouncement = catchAsync(async (req: any, res) => {
  const userRole = req.user.role;
  const result = await announcementService.allAnnouncementDB(req.user, userRole, req.query);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "All  announcement  get successfully ",
    pagination: result.pagination,
    data: result.announcement,
  });
});

export const announcementController = {
  createAnnouncement,
  allAnnouncement,
};
