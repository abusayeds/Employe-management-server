import { Types } from "mongoose";

export type WeekDay =
    | "Monday"
    | "Tuesday"
    | "Wednesday"
    | "Thursday"
    | "Friday"
    | "Saturday"
    | "Sunday";

export type Shift = {
    shiftName: "free" | "intensive" | "split"
    frist_time?: {
        start_time: string;
        end_time: string;
    }
    second_time?: {
        start_time: string;
        end_time: string;
    }
    start_time: string;
    end_time: string;
    duration: string;
    grace_time: number;
};


export type TEmployee = {
    _id?: Types.ObjectId | string;
    user_id: string;
    company_id: string;
    weekand: WeekDay[];
    role: string;
    designation: string;
    nid: string;
    address: string;
    work_shift: Shift
    is_active: boolean;
    joined_at: Date;
    created_at?: Date;
    updated_at?: Date;
};
