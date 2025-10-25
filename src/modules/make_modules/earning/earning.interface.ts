import type { Types } from "mongoose";

import type { TRole } from "../../../utils/role";

export type TEarning = {
  _id: Types.ObjectId;
  role: TRole;
  amount: number;
  purchasePlan_id: Types.ObjectId;
  collaborator_id: Types.ObjectId;
  company_id: Types.ObjectId;
  user_id: Types.ObjectId;
  companyName: string;
  payment_status: string;
  transactionId: string;
  createdAt?: string;
};
