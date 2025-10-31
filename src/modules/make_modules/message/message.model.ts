import { model, Schema } from "mongoose";

import type { IMessage } from "./message.interface";

const AttachmentSchema = new Schema(
  {
    url: { type: String, required: true }, // file URL (e.g., S3, Cloudinary)
    type: {
      type: String,
      enum: ["image", "video", "audio", "file"],
      required: true,
    },
    name: { type: String }, // original file name
    size: { type: Number }, // optional: file size in bytes
  },
  { _id: false }, // no separate ID for attachment
);

const MessageSchema = new Schema<IMessage>(
  {
    conversation_id: { type: Schema.Types.ObjectId, required: true },
    sender_id: { type: Schema.Types.ObjectId, required: true },
    message_text: { type: String, required: false, default: "" },
    attachments: { type: AttachmentSchema, default: null },
    isDeleted: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  },
);

export const MessageModel = model<IMessage>("Message", MessageSchema);
