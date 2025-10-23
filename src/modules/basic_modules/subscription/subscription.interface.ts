import type { Types } from "mongoose";

export const SubscriptionNames = {
  Basic_Plan: "Basic_Plan",
  Business_Plan: "Business_Plan",
  Branch_Plan: "Branch_Plan",
} as const;

export type TSubscriptionName = keyof typeof SubscriptionNames;
export const SubscriptionName = [...Object.values(SubscriptionNames)] as TSubscriptionName[];

export type TSubscription = {
  _id: Types.ObjectId;
  name: TSubscriptionName;
  price: number;
  duration: number;
  tag_line: string;
  additional_info: string;
  employee_limit: number;
  per_employee_price: number;
  per_branch_price: number;
  min_expiration: number;
  isCheckInAvailable: boolean;
  isNotificationAvailable: boolean;
  isUserManagementAvailable: boolean;
  isChatAvailable: boolean;
  isCalendarAvailable: boolean;
  isGeolocationAvailable: boolean;
  isCustomizationAvailable: boolean;
  isBranchAvailable: boolean;
};
