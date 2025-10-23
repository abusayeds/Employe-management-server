import type { Types } from "mongoose";

import type { TSubscriptionName } from "../../basic_modules/subscription/subscription.interface";

export type TPurchasePlan = {
  _id?: Types.ObjectId;
  company_id: Types.ObjectId;
  name: TSubscriptionName;
  price: number;
  duration: number;
  employee_limit: number;
  transactionId?: string;
  isCheckInAvailable: boolean;
  isNotificationAvailable: boolean;
  isUserManagementAvailable: boolean;
  isChatAvailable: boolean;
  isCalendarAvailable: boolean;
  isGeolocationAvailable: boolean;
  isCustomizationAvailable: boolean;
  isBranchAvailable: boolean;
  expiredDate: Date;
  successUrl?: string;
  cancelUrl?: string;
};
