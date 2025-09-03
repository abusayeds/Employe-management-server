
export type TAttendance = {
    id: string;
    company_id: string;
    branch_id: string;
    user_id: string;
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


