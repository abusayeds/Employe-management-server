import { Types } from "mongoose";
import { IUser } from "../../basic_modules/user/user.interface";

export interface TBranch {
    id?: Types.ObjectId;
    name: string;
    user_id: Types.ObjectId | IUser;
    company_id: Types.ObjectId | IUser;
    address: string;
    cif: string;
    admin_id?: Types.ObjectId;
    isDeleted?: boolean;
}
