import { Types } from "mongoose";

export type TConversationParticipant = {
    user_id: Types.ObjectId;
    company_id: Types.ObjectId;
    branch_id: Types.ObjectId;
};

export type TConversation = {
    _id?: Types.ObjectId;
    participants: TConversationParticipant[];
    company_id: Types.ObjectId;
    user_id: Types.ObjectId;
    branch_id: Types.ObjectId;
    is_blocked: boolean;
    last_message_id: Types.ObjectId;
    is_mute_by: string[];
    is_deleted_by: string[];
    updated_at: Date;
};
