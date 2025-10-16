import type { Types } from "mongoose";

export interface TTransaction {
  collaboratorId: Types.ObjectId;
  balance: number;
  version: number;
}
