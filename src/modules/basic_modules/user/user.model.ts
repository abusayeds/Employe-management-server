import bcrypt from "bcrypt";
import mongoose, { Schema } from "mongoose";
import { roleValues } from "../../../utils/role";
import { IOTP, IUser } from "./user.interface";
const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "name is required"],
      trim: true,
      minlength: [3, "name must be at least 3 characters"],
      maxlength: [50, "name must be at most 50 characters"]
    },
    email: { type: String, required: [true, "email is required"], unique: true, trim: true },
    phone_number: {
      type: String,
      trim: true,
    },

    image: {
      type: String,
      required: false,

    },
    password: {
      type: String,
      required: [true, "Password is required",],
      minlength: 3,
      set: (v: string) => bcrypt.hashSync(v, bcrypt.genSaltSync(Number(12))
      ),
      select: 0
    },
    is_email_verified: {
      type: Boolean,
      default: false
    },
    role: {
      type: String,
      required: [true, "Role is required"],
      enum: roleValues,
    },
    branch: { type: Schema.Types.ObjectId, ref: "Branch", },
    company: { type: Schema.Types.ObjectId, ref: "Company", },
    collaborator: { type: Schema.Types.ObjectId, ref: "Collaborator", },
    employee: { type: Schema.Types.ObjectId, ref: "Collaborator", },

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

export const OTPModel = mongoose.model<IOTP>("OTP", OTPSchema);
