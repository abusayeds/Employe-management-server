import { Schema, model } from "mongoose";

import type { TWithdraw } from "./withdraw.interface";

const withdrawSchema = new Schema<TWithdraw>(
  {
    collaborator_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    earning_id: { type: Schema.Types.ObjectId, ref: "Earning", required: true },
    company_id: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    amount: { type: Number, required: true },
    method: {
      type: String,
      enum: ["bkash", "nagad", "bank", "paypal"],
      required: false,
    },
    accountInfo: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "completed"],
      default: "pending",
    },
    requestedAt: { type: Date, default: Date.now },
    processedAt: { type: Date },
    transactionId: { type: String },
  },
  {
    timestamps: true,
  },
);

export const WithdrawModel = model<TWithdraw>("Withdraw", withdrawSchema);
