import { Schema, model } from "mongoose";

import type { TCollaborator } from "./collaborator.interface";

const CollaboratorSchema = new Schema<TCollaborator>(
  {
    name: {
      type: String,
      required: [true, "name is required"],
      trim: true,
      minlength: [3, "name must be at least 3 characters"],
      maxlength: [50, "name must be at most 50 characters"],
    },
    user_id: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    total_balance: { type: Number, required: true, default: 0 },
    total_withdraw_amount: { type: Number, required: true, default: 0 },
    commission_range: { type: Number, required: true },
    accountInfo: { type: String, required: false },
    created_by: { type: String, required: true },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

export const CollaboratorModel = model<TCollaborator>("Collaborator", CollaboratorSchema);
