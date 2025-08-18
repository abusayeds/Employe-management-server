import { Types } from "mongoose";
import { WorkShiftType } from "./employee.constant";

export type WeekDay =
    | "Monday"
    | "Tuesday"
    | "Wednesday"
    | "Thursday"
    | "Friday"
    | "Saturday"
    | "Sunday";

export type TLeave = {
    leaveType: "annual" | "sick" | "casual" | "maternity" | "paternity" | "personal";
    availableLeaves: number;
    usedLeaves: number;
    remainingLeaves: number;
}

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
    user_id: Types.ObjectId;
    company_id: Types.ObjectId;
    branch_id: Types.ObjectId | null;
    weekand: WeekDay[];
    leaveInfo: TLeave[],
    role: string;
    designation: string;
    nid: string;
    address: string;
    work_shift: TShift
    is_active: boolean;
    joined_at: Date;
};
