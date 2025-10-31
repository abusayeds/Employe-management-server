import mongoose, { Schema } from "mongoose";

import type { TNotification } from "./notification.interface";
import { roleValues } from "../../../utils/role";
const NotificationSchema: Schema = new Schema<TNotification>(
  {
    notify_to: {
      type: String,
      enum: roleValues,
    },
    target_id: [{ type: Schema.Types.ObjectId, ref: "User" }],
    company_id: { type: Schema.Types.ObjectId, ref: "User", default: null },
    branch_id: { type: Schema.Types.ObjectId, ref: "User", default: null },
    content: { type: String },
    title: { type: String },
    details: { type: String, default: "" },
    is_read: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const NotificationModel = mongoose.model<TNotification>("Notification", NotificationSchema);
