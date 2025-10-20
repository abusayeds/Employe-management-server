import type { Types } from "mongoose";

export interface TWallet {
  userId: Types.ObjectId;
  balance: number;
  version: number;
}
