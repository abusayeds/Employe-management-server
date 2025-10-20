import type { Types } from "mongoose";

export interface TTransaction {
  collaboratorId: Types.ObjectId;
  companyId: Types.ObjectId;
  subscriptionId: Types.ObjectId;
}
