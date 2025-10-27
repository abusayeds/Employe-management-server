import type { Types } from "mongoose";

export interface IMessage extends Document {
  conversation_id: Types.ObjectId;
  sender_id: Types.ObjectId;
  message_text: string;
  attachments: string[];
  isDeleted: boolean;
}
