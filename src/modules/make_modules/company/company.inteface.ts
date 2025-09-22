import { Types } from "mongoose";
import { IUser } from "../../basic_modules/user/user.interface";
import { WeekDay } from "../employee/employee.interface";

export type TCompany = {
    _id?: Types.ObjectId | null;
    collaborator_id?: Types.ObjectId | null;
    admin_id?: Types.ObjectId | null;
    user_id: Types.ObjectId | IUser;
    description: string;
    attachement: string[];
    name: string;
    weekEnd: WeekDay[];
    representative_name: string;
    address: string;
    cif: string;
    commission_range: number;
    companyLogo: string
    isDeleted?: boolean;
    isBranch: boolean
};
