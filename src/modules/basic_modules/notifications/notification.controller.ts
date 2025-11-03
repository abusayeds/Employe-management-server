import type { Request, Response } from "express";
import httpStatus from "http-status";

import { notifucationService } from "./notification.service";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";

export const getMyNotifications = catchAsync(async (req: Request, res: Response) => {
  const user = req.user; // authenticated user
  const userRole = user.role;
  const company_id = user._id || user?.employee?.company_id || req.query.company_id;
  const branch_id = user._id || user?.employee?.branch_id || req.query.branch_id;

  // Pagination params from query
  const page = Number(req.query.page) || 1;

  const limit = Number(req.query.limit) || 10;

  const notifications = await notifucationService.getNotificationsFromDB({
    company_id,
    branch_id,
    user_id: user._id,
    userRole,
    page,
    limit,
  });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Notifications fetched successfully.",
    data: notifications.data,
    pagination: notifications.meta,
  });
});
