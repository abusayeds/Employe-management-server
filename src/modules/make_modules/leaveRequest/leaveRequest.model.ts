import mongoose, { model, Schema } from "mongoose";

import type { TLeaveRequest } from "./leaveRequest.interface";

const leaveRequestSchema = new Schema<TLeaveRequest>(
  {
    company_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Company",
    },
    branch_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      default: null,
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    leave_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Leaves",
    },
    accepted_by: {
      type: mongoose.Schema.Types.ObjectId,
      required: false,
      ref: "User",
      default: null,
    },
    employee_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Employee",
    },
    type: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    attachment: {
      type: String,
      default: "",
    },
    start_date: {
      type: Date,
      required: true,
    },
    end_date: {
      type: Date,
      required: true,
    },
    daysCount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["accepted", "rejected", "pending"],
      default: "pending",
      required: true,
    },
    is_accepted: {
      type: Boolean,
      required: true,
      default: false,
    },
    accepted_at: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

export const LeaveRequestModel = model<TLeaveRequest>("LeaveRequest", leaveRequestSchema);
