import { Types } from "mongoose";
import { TAttendanceStatus } from "./attendanch.utils";

export type TAttendance = {
    company_id: Types.ObjectId;
    branch_id: Types.ObjectId;
    user_id: Types.ObjectId;
    attendance: [
        {
            type: TAttendanceStatus
            first_check_in: Date | null;
            first_check_out: Date | null;
            duration: number;
            actual_attendance?: string;
        },
        {
            type: TAttendanceStatus
            second_check_in: Date | null;
            second_check_out: Date | null;
            duration: number;
            actual_attendance?: string;
        }
    ]
    location: string;
};


