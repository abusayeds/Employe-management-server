import { model, Schema } from "mongoose";

import type { TCompany } from "./company.inteface";

const CompanySchema = new Schema<TCompany>(
  {
    collaborator_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    admin_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    companyLogo: {
      type: String,
    },
    // edit by janardhan
    description: { type: String, required: [false, "Description is required"] },
    weekEnd: {
      type: [String],
      enum: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      required: true,
      default: ["Sunday", "Saturday"],
    },
    attachement: { type: [String] },
    name: {
      type: String,
      required: [true, "name is required"],
      trim: true,
      minlength: [3, "name must be at least 3 characters"],
      maxlength: [50, "name must be at most 50 characters"],
    },
    representative_name: { type: String, required: [true, "Representative name is required"] },
    address: { type: String, required: [true, "Address is required"] },
    cif: { type: String, required: [true, "CIF is required"] },
    phone_number: { type: String, required: [true, "Phone number is required"] },
    commission_range: {
      type: Number,
    },
    isBranch: { type: Boolean, default: false },
    is_checkIn_available: { type: Boolean, default: true },
    is_quote_available: { type: Boolean, default: true },
    has_branch: { type: Boolean, default: false },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

export const CompanyModel = model<TCompany>("Company", CompanySchema);
CompanySchema.index({ isDeleted: 1, user_id: 1 });
