import type { Types } from "mongoose";

import type { IUser } from "../../basic_modules/user/user.interface";

export interface TBranch {
  _id?: Types.ObjectId;
  name: string;
  user_id: Types.ObjectId | IUser;
  manager_id: Types.ObjectId | IUser;
  company_id: Types.ObjectId | IUser;
  address: string;
  manager: string;
  cif: string;
  admin_id?: Types.ObjectId;
  isDeleted?: boolean;
}
