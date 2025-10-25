import { model, Schema } from "mongoose";

import type { TEarning } from "./earning.interface";
import { roleValues } from "../../../utils/role";

const earningSchema = new Schema<TEarning>(
  {
    role: {
      type: String,
      required: [true, "Role is required"],
      enum: roleValues,
    },
    purchasePlan_id: { type: Schema.Types.ObjectId, ref: "PurchasePlan", required: true },
    amount: { type: Number, required: true },
    collaborator_id: { type: Schema.Types.ObjectId, ref: "user" },
    company_id: { type: Schema.Types.ObjectId, required: true, ref: "Company" },
    user_id: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    companyName: { type: String, required: true },
    payment_status: { type: String, required: true, enum: ["pending", "paid"] },
    transactionId: { type: String, required: true },
  },
  {
    timestamps: true,
  },
);

export const EarningModel = model<TEarning>("Earning", earningSchema);
earningSchema.index({ company_id: 1, collaborator_id: 1 });
