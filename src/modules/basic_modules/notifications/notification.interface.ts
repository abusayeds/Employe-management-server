import type { Types } from "mongoose";

import type { TRole } from "../../../utils/role";

// Define the INotification type
export type TNotification = {
  notify_to?: TRole;
  sender_id?: Types.ObjectId[];
  target_id?: Types.ObjectId[];
  company_id?: Types.ObjectId;
  branch_id?: Types.ObjectId;
  content?: string;
  title: string;
  details?: string;
  is_read?: boolean;
};
