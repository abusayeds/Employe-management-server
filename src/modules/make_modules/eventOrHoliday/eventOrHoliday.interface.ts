import type { Types } from "mongoose";

export type TEventOrHoliday = {
  _id?: Types.ObjectId;
  company_id: Types.ObjectId;
  branch_id?: Types.ObjectId | null;
  title: string;
  description: string;
  start_date: Date;
  end_date: Date;
  isDeleted?: boolean;
  type: "holiday" | "event";
  isNotificationAvailable?: boolean;
};
