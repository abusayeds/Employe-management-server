import { Types } from "mongoose";

export interface TBranch {
    id?: Types.ObjectId;
    name: string;
    user_id: Types.ObjectId;
    company_id: Types.ObjectId;
    branch_name: string;
    branch_email: string;
    address: string;
    cif: string;
    admin_id?: Types.ObjectId;
}
