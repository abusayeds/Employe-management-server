import { Types } from "mongoose";

export type TEvent = {
    _id?: Types.ObjectId;
    company_id: Types.ObjectId;
    branch_id?: Types.ObjectId | null;
    title: string;
    description: string;
    start_date: Date;
    end_date: Date;
    type: string;
    is_notification_available: boolean;
}