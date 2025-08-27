import { Schema, model } from 'mongoose';
import { TConversation, TConversationParticipant } from './conversation.interface';


const ConversationParticipantSchema = new Schema<TConversationParticipant>(
    {
        user_id: { type: Schema.Types.ObjectId, required: true },
        company_id: { type: Schema.Types.ObjectId, required: true },
        branch_id: { type: Schema.Types.ObjectId, default: null },
    },
    { _id: false }
);

const ConversationSchema = new Schema<TConversation>(
    {
        participants: { type: [ConversationParticipantSchema], required: true },
        user_id: { type: Schema.Types.ObjectId, required: true },
        company_id: { type: Schema.Types.ObjectId, required: true },
        branch_id: { type: Schema.Types.ObjectId, default: null },
        is_blocked: { type: Boolean, default: false },
        last_message_id: { type: Schema.Types.ObjectId, default: null },
        is_mute_by: { type: [String], default: [] },
        is_deleted_by: { type: [String], default: [] },
        // updated_at: { type: Date, default: Date.now },
    },
    {
        timestamps: false,
        versionKey: false,
    }
);

export const ConversationModel = model<TConversation>('Conversation', ConversationSchema);