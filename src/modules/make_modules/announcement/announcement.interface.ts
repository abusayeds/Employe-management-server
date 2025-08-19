import { Types } from "mongoose";

export type TAnnouncement = {
    _id?: Types.ObjectId;
    company_id: Types.ObjectId;
    branch_id?: Types.ObjectId | null;
    title: string;
    description: string;
    is_notification_available: boolean;
}