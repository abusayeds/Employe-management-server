import type { Types } from "mongoose";

export type TConversationParticipant = {
  user_id: Types.ObjectId;
  company_id: Types.ObjectId;
  branch_id: Types.ObjectId;
};

export type TConversation = {
  _id?: Types.ObjectId;
  participants: Types.ObjectId[];
  company_id: Types.ObjectId;
  user_id: Types.ObjectId;
  branch_id: Types.ObjectId;
  is_blocked: boolean;
  last_message_id: Types.ObjectId;
  last_message_text: string;
  is_mute_by: string[];
  is_deleted_by: string[];
  updated_at: Date;
  chatWith?: TChatUser;
};

export type TChatUser = {
  _id: Types.ObjectId;
  name: string;
  email: string;
  image?: string;
};
