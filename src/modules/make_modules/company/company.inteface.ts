import type { Types } from "mongoose";

import type { IUser } from "../../basic_modules/user/user.interface";
import type { WeekDay } from "../employee/employee.interface";

export type TCompany = {
  _id?: Types.ObjectId | null;
  collaborator_id?: Types.ObjectId | null;
  admin_id?: Types.ObjectId | null;
  user_id: Types.ObjectId | IUser;
  description?: string;
  attachement: string[];
  name: string;
  weekEnd: WeekDay[];
  representative_name: string;
  address: string;
  cif: string;
  phone_number: string;
  commission_range: number;
  companyLogo: string;
  isDeleted?: boolean;
  isBranch: boolean;
  branch?: Types.ObjectId | null;
  branch_id?: Types.ObjectId | null;
  is_checkIn_available?: boolean;
  is_quote_available?: boolean;
  has_branch?: boolean;
};
