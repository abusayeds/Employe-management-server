import { model, Schema } from "mongoose";

import type { TPurchasePlan } from "./purchase-plan.interface";
import { SubscriptionName } from "../../basic_modules/subscription/subscription.interface";

const PurchasePlanSchema = new Schema<TPurchasePlan>(
  {
    company_id: { type: Schema.Types.ObjectId, required: true },
    name: { type: String, required: true, enum: SubscriptionName },
    price: { type: Number, required: true },
    duration: { type: Number, required: true },
    employee_limit: { type: Number, required: true },
    isCheckInAvailable: { type: Boolean, required: true },
    isNotificationAvailable: { type: Boolean, required: true },
    isUserManagementAvailable: { type: Boolean, required: true },
    isChatAvailable: { type: Boolean, required: true },
    isCalendarAvailable: { type: Boolean, required: true },
    isGeolocationAvailable: { type: Boolean, required: true },
    isCustomizationAvailable: { type: Boolean, required: true },
    isBranchAvailable: { type: Boolean, required: true },
    expiredDate: { type: Date, required: true },
  },
  {
    timestamps: true,
  },
);

export const PurchasePlanModel = model<TPurchasePlan>("PurchasePlan", PurchasePlanSchema);
