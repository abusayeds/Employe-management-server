import { Types } from "mongoose";
import { AttendenceStatus } from "./attendance.model";

export type TAttendance = {
    id: Types.ObjectId;
    company_id: Types.ObjectId;
    branch_id: Types.ObjectId;
    user_id: Types.ObjectId;
    attendance: [
        {
            type: AttendenceStatus
            first_check_in:string | null;
            first_check_out: string | null;
            duration: number;
            actual_attendance?: string;
        },
        {
            type: AttendenceStatus
            second_check_in:string |null;
            second_check_out: string | null;
            duration: number;
            actual_attendance?: string;
        }
    ]
    location: string;
    is_accepted: boolean;
    remark: string;
    created_at: Date;
    updated_at: Date;
};


