import mongoose, { Schema } from "mongoose";
import { roleValues } from "../../../utils/role";
import { TNotification } from "./notification.interface";
const NotificationSchema: Schema = new Schema<TNotification>(
  {
    notify_to: {
      type: String,
      required: [true, "Role is required"],
      enum: roleValues,
    },
    target_id: [{ type: Schema.Types.ObjectId, ref: "User" }],
    content: { type: String },
    title: { type: String },
    reasone: { type: String, required: true },
    is_read: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const NotificationModel = mongoose.model<TNotification>("Notification", NotificationSchema);