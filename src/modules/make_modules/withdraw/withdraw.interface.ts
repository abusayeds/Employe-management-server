import type { Types } from "mongoose";

export type TWithdrawStatus = "pending" | "approved" | "rejected" | "completed";

export interface TWithdraw {
  collaborator_id: Types.ObjectId; // who is withdrawing
  earning_id: Types.ObjectId; // reference to earning
  company_id: Types.ObjectId;
  amount: number; // how much to withdraw
  method: "bkash" | "nagad" | "bank" | "paypal"; // or customize as needed
  accountInfo: string; // account number / details
  status: TWithdrawStatus; // current status of withdrawal
  requestedAt?: Date; // when request was made
  processedAt?: Date; // when it was completed or rejected
  transactionId?: string;
}
