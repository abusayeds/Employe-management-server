import { Schema, model } from "mongoose";

import type { TAnnouncement } from "./announcement.interface";

const EventSchema = new Schema<TAnnouncement>(
  {
    company_id: { type: Schema.Types.ObjectId, required: true, ref: "Company" },
    branch_id: { type: Schema.Types.ObjectId, default: null, ref: "Brance" },
    title: { type: String, required: true },
    description: { type: String, required: true },
    is_notification_available: { type: Boolean, required: true, default: true },
  },
  { timestamps: true },
);

export const AnnouncementModel = model<TAnnouncement>("Announcement", EventSchema);
