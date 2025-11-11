import type { Types } from "mongoose";

export type TCollaborator = {
  _id?: Types.ObjectId;
  name: string;
  user_id: Types.ObjectId;
  commission_range: number;
  total_balance: number;
  total_withdraw_amount: number;
  isDeleted?: boolean;
  created_by: string;
  accountInfo: string;
};
