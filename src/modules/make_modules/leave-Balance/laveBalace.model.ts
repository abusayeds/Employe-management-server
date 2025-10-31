import type { Types } from "mongoose";
import { Schema, model } from "mongoose";

export const Leaves_types = {
  "Personal Leave": "Personal Leave",
  "Maternity Leave": "Maternity Leave",
  "Paternity Leave": "Paternity Leave",
  "Casual Leave": "Casual Leave",
  "Sick Leave": "Sick Leave",
  "Annual Leave": "Annual Leave",
} as const;

export type TLeavesTypes = keyof typeof Leaves_types;

export const LEAVE_TYPES = [...Object.keys(Leaves_types)] as TLeavesTypes[];

export interface TLeaveInfo {
  _id?: Types.ObjectId;
  company_id: Schema.Types.ObjectId;
  leaveType: TLeavesTypes;
  leaves_balance: number;
}

const LeaveSchema = new Schema<TLeaveInfo>(
  {
    company_id: { type: Schema.Types.ObjectId, required: true, ref: "Company" },
    leaveType: {
      type: String,
      required: true,
      enum: LEAVE_TYPES,
      message: "Invalid leave type",
    },
    leaves_balance: { type: Number, required: true },
  },
  {
    timestamps: true,
  },
);

export const LeaveModel = model<TLeaveInfo>("Leave", LeaveSchema);
