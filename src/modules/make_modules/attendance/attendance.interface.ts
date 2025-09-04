import { Types } from "mongoose";

export type TAttendance = {
    id: Types.ObjectId;
    company_id: Types.ObjectId;
    branch_id: Types.ObjectId;
    user_id: Types.ObjectId;
    attendance: [
        {
            type: 'Late' | 'Absent' | 'Present' | 'Weekend' | 'Holiday' | 'Leave' | 'Manual_Present' | 'Manual_Absent'
            first_check_in: Date | null;
            first_check_out: Date | null;
            duration: number;
            actual_attendance?: string;
        },
        {
            type: 'Late' | 'Absent' | 'Present' | 'Weekend' | 'Holiday' | 'Leave' | 'Manual_Present' | 'Manual_Absent'
            second_check_in: Date | null;
            second_check_out: Date | null;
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


