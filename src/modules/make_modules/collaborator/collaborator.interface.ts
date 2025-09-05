import { Types } from "mongoose";

export type TCollaborator = {
    _id?: Types.ObjectId;
    name: string;
    user_id: Types.ObjectId;
    total_balance: number;
    total_withdraw_amount: number;
    created_by: string;
};