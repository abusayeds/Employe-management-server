import { Document, Types } from "mongoose";
import { TRole } from "../../../utils/role";



export interface IUser {
  _id?: Types.ObjectId | null;
  name: string;
  email: string;
  phone_number: string;
  image: string;
  confirmPassword?: string
  password: string;
  is_email_verified: boolean;
  role: TRole;
  branch?: Types.ObjectId | null;
  company?: Types.ObjectId | null;
  employee?: Types.ObjectId | null;
  loginAttempts: number;
  collaborator?: Types.ObjectId | null;
  isDeleted: boolean;
}


export type IOTP = {
  email: string;
  otp: string;
  expiresAt: Date;
} & Document;
