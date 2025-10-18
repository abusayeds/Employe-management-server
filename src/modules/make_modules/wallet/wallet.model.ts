import { Schema, model } from "mongoose";

import type { TWallet } from "./wallet.interface";

const walletSchema = new Schema<TWallet>(
  {
    userId: { type: Schema.Types.ObjectId, required: true },
    balance: { type: Number, required: true },
    version: { type: Number, required: true },
  },
  {
    timestamps: true,
  },
);

export const WalletModel = model<TWallet>("wallet", walletSchema);
