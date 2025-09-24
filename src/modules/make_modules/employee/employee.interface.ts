import { Types } from "mongoose";
import { IUser } from "../../basic_modules/user/user.interface";
import { WorkShiftType } from "./employee.constant";

export type WeekDay =
    | "Monday"
    | "Tuesday"
    | "Wednesday"
    | "Thursday"
    | "Friday"
    | "Saturday"
    | "Sunday"; 



export type TShift = {
    shiftName: WorkShiftType;
    first_time?: {
        start_time: string;
        end_time: string;
        duration?: string;
    };
    second_time?: {
        start_time: string;
        end_time: string;
        duration?: string;
    };
    start_time: string;
    end_time: string;
    duration: string;
    grace_time: number;
};


export type TEmployee = {
    _id?: Types.ObjectId;
    name: string;
    user_id: Types.ObjectId | IUser;
    company_id: Types.ObjectId | IUser;
    branch_id: Types.ObjectId | IUser;
    weekEnd: WeekDay[];
    role: string;
    designation: string;
    employeeId: number
    nid: string;
    address: string;
    work_shift: TShift
    is_active: boolean;
    joined_at: Date;
    isDeleted?: boolean;
};
