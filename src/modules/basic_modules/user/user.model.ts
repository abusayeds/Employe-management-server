import bcrypt from "bcrypt";
import mongoose, { Schema } from "mongoose";

import type { IOTP, IUser } from "./user.interface";
import { roleValues } from "../../../utils/role";
const UserSchema = new Schema<IUser>(
  {
    inspectorName: { type: String },
    inspectorTitle: { type: String },
    inspectoraddress: { type: String },
    email: { type: String, required: [true, "email is required"], unique: true, trim: true },
    phone_number: {
      type: String,
      trim: true,
      required: false,
      default: "",
    },
    image: {
      type: String,
      required: false,
      default: "dummy.jpg",
    },
    name: {
      type: String,
      required: false,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 3,
      set: (v: string) => bcrypt.hashSync(v, bcrypt.genSaltSync(Number(12))),
      select: 0,
    },
    is_email_verified: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      required: [true, "Role is required"],
      enum: roleValues,
    },
    branch: { type: Schema.Types.ObjectId, ref: "Branch" },
    company: { type: Schema.Types.ObjectId, ref: "Company" },

    company_id: {
      type: Schema.Types.ObjectId,
      ref: "CompanyModel",
      required: false,
    },
    collaborator: { type: Schema.Types.ObjectId, ref: "Collaborator" },
    employee: { type: Schema.Types.ObjectId, ref: "Employee" },
    loginAttempts: {
      type: Number,
      default: 0,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export const UserModel = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

const OTPSchema = new Schema<IOTP>({
  email: { type: String, required: true, trim: true },
  otp: { type: String, required: true, trim: true },
  expiresAt: { type: Date, required: true },
});

OTPSchema.index({ email: 1 });
export const OTPModel = mongoose.model<IOTP>("OTP", OTPSchema);
