import { Types } from "mongoose";
import { IUser } from "../../basic_modules/user/user.interface";
import { TEmployee } from "../employee/employee.interface";

export type TLeaveRequest = {
    _id?: Types.ObjectId;
    company_id: Types.ObjectId;
    branch_id: Types.ObjectId;
    user_id: Types.ObjectId | IUser;
    employee_id: Types.ObjectId | TEmployee;
    leave_id: Types.ObjectId;
    type: string;
    description: string;
    attachment: string[];
    start_date: Date;
    end_date: Date;
    daysCount: number
    status: "accepted" | "rejected" | "pending",
    is_accepted: boolean;
    accepted_at: Date | null;
}
