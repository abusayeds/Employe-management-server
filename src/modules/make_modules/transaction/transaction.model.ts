import { Schema, model } from "mongoose";

import type { TTransaction } from "./transaction.interface";

const transactionSchema = new Schema<TTransaction>(
  {
    collaboratorId: { type: Schema.Types.ObjectId, required: true },
    companyId: { type: Schema.Types.ObjectId, required: true },
    subscriptionId: { type: Schema.Types.ObjectId, required: true },
  },
  {
    timestamps: true,
  },
);

export const TransactionModel = model<TTransaction>("transaction", transactionSchema);
