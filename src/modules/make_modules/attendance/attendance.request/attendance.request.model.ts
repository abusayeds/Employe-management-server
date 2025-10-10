import mongoose, { Schema, Types } from "mongoose";

import { AttendenceStatus } from "../attendance.model";
import type { TAttendanceRequest } from "./attendance.interface";

const AttendanceRequestSchema: Schema = new Schema<TAttendanceRequest>(
  {
    company_id: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    branch_id: { type: Schema.Types.ObjectId, ref: "User" },
    employee_id: { type: Types.ObjectId, required: true, ref: "User" },
    attendance_id: { type: Types.ObjectId, required: true, ref: "Attendance" },
    type: { type: String, enum: Object.values(AttendenceStatus), required: true },
    which_shift: { type: String },
  },
  {
    timestamps: true,
  },
);

// Create the model based on the schema
const AttendanceRequestModel = mongoose.model<TAttendanceRequest>(
  "AttendanceRequest",
  AttendanceRequestSchema,
);

export default AttendanceRequestModel;
