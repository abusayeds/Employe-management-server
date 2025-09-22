/* eslint-disable @typescript-eslint/no-explicit-any */
import { Document, Types } from "mongoose";
import { TRole } from "../../../utils/role";
import { TBranch } from "../../make_modules/branch/branch.interface";
import { TCollaborator } from "../../make_modules/collaborator/collaborator.interface";
import { TCompany } from "../../make_modules/company/company.inteface";
import { TEmployee } from "../../make_modules/employee/employee.interface";



export interface IUser {
  _id?: Types.ObjectId | null;
  inspectorName?: string
  inspectoraddress?: string
  inspectorTitle?: string
  email: string;
  phone_number: string;
  image: string;
  confirmPassword?: string
  password: string;
  is_email_verified: boolean;
  role: TRole;
  branch?: Types.ObjectId | TBranch;
  company?: Types.ObjectId | TCompany;
  company_id?: Types.ObjectId | TCompany;
  employee?: Types.ObjectId | TEmployee;
  loginAttempts: number;
  collaborator?: Types.ObjectId | TCollaborator
  isDeleted: boolean;
  createdAt?: any
}


export type IOTP = {
  email: string;
  otp: string;
  expiresAt: Date;
} & Document;
