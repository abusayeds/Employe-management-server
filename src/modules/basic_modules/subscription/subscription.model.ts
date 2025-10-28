import mongoose, { Schema } from "mongoose";

import type { TSubscription } from "./subscription.interface";
import { SubscriptionName } from "./subscription.interface";

const subscriptionSchema = new Schema<TSubscription>({
  name: {
    type: String,
    required: true,
    enum: SubscriptionName,
  },
  price: { type: Number, required: true, default: 0 },
  duration: { type: Number, required: true, default: 30 },
  employee_limit: { type: Number, required: true, default: 1 },
  tag_line: { type: String, required: false },
  additional_info: { type: String, required: false },
  per_employee_price: { type: Number, required: true, default: 0 },
  per_branch_price: { type: Number },
  min_expiration: { type: Number, required: true, default: 30 },
  isCheckInAvailable: { type: Boolean, required: true, default: true },
  isNotificationAvailable: { type: Boolean, required: true, default: true },
  isUserManagementAvailable: { type: Boolean, required: true, default: true },
  isChatAvailable: { type: Boolean, required: true, default: false },
  isCalendarAvailable: { type: Boolean, required: true, default: false },
  isGeolocationAvailable: { type: Boolean, required: true, default: false },
  isCustomizationAvailable: { type: Boolean, required: true, default: false },
  isBranchAvailable: { type: Boolean, required: true, default: false },
});

const SubscriptionModel = mongoose.model<TSubscription>("Subscription", subscriptionSchema);

export default SubscriptionModel;
