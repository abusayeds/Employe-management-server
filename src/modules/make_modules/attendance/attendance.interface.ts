export type TAttendance = {
    id: string;
    company_id: string;
    branch_id: string;
    user_id: string;
    attendance_type: "Late" | "Absent" | "Present" | "Weekend" | "Holiday" | "Leave";
    actual_attendance: string;
    check_in: Date | null;
    check_out: Date | null;
    location: string;
    duration: number;
    is_accepted: boolean;
    remark: string;
    created_at: Date;
    updated_at: Date;
};


