import type { Types } from "mongoose";

import type { TRole } from "../../../utils/role";

export type TEarning = {
  role: TRole;
  amount: number;
  purchasePlan_id: Types.ObjectId;
  collaborator_id: Types.ObjectId;
  company_id: Types.ObjectId;
  companyName: string;
  payment_status: string;
  createdAt?: string;
};
