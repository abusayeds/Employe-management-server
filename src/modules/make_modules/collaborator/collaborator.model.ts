

import { Schema, model } from "mongoose";
import { TCollaborator } from "./collaborator.interface";

const CollaboratorSchema = new Schema<TCollaborator>({
    user_id: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    total_balance: { type: Number, required: true, default: 0 },
    total_withdraw_amount: { type: Number, required: true, default: 0 },
    created_by: { type: String, required: true },
}, {
    timestamps: true,
});

export const CollaboratorModel = model<TCollaborator>("Collaborator", CollaboratorSchema);

