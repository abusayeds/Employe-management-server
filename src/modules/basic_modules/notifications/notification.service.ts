/* eslint-disable @typescript-eslint/no-explicit-any */
import { Types } from "mongoose";

import type { TNotification } from "./notification.interface";
import { NotificationModel } from "./notification.model";
import { role } from "../../../utils/role";
import { getSocketIO } from "../../../utils/socket";
interface GetNotificationsParams {
  company_id?: string;
  branch_id?: string;
  user_id?: string;
  userRole: keyof typeof role;
  page?: number;
  limit?: number;
}

const createNotificationDB = async (payload: TNotification) => {
  try {
    const createNotification: TNotification = await NotificationModel.create(payload);

    if (createNotification) {
      // console.log(`Notification log: ${createNotification}`);
      const io = getSocketIO();

      // Emit notification to super_admin
      io.emit(`notification+${role.super_admin}`, createNotification);

      // Emit notification to each target_id if it's an array
      if (Array.isArray(createNotification.target_id) && createNotification.target_id.length > 0) {
        createNotification.target_id.forEach((targetId) => {
          io.emit(`notification+${targetId.toString()}`, createNotification);
        });
      }

      return createNotification;
    } else {
      throw new Error("Failed to create notification");
    }
  } catch (error: any) {
    console.error("Error creating notification:", error);
    return `Error: ${error.message}`;
  }
};
const getNotificationsFromDB = async ({
  company_id,
  branch_id,
  user_id,
  userRole,
  page = 1,
  limit = 10,
}: GetNotificationsParams) => {
  const query: Record<string, any> = {};

  // ✅ Filter by role
  // query.notify_to = userRole;

  // ✅ Company-level filter
  // if (company_id) {
  //   query.company_id = new Types.ObjectId(company_id);
  // }

  // // ✅ Branch-level filter (only if applicable)
  // if (branch_id) {
  //   query.branch_id = new Types.ObjectId(branch_id);
  // }
  // if (user_id || company_id || branch_id) {
  //   query.target_id = { $in: new Types.ObjectId(user_id) };
  // }

  query.target_id = user_id;
  query.notify_to = userRole;
  console.log(query);
  // ✅ Pagination calculation
  const skip = (page - 1) * limit;
  // ✅ Fetch notifications
  const [notifications, total] = await Promise.all([
    NotificationModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    NotificationModel.countDocuments(query),
  ]);
  // ✅ Return paginated result
  return {
    meta: {
      totalData: total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: false,
      hasPrevPage: false,
    },
    data: notifications,
  };
};
export const notifucationService = {
  createNotificationDB,
  getNotificationsFromDB,
};
