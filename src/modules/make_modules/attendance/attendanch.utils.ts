// attendanceStatus.ts


export const attendanceStatus = {
    late: "Late",
    absent: "Absent",
    present: "Present",
    weekend: "Weekend",
    holiday: "Holiday",
    leave: "Leave",
    manual_present: "Manual_Present",
    manual_absent: "Manual_Absent"
} as const;

export type TAttendanceStatus = keyof typeof attendanceStatus;

export const attendanceStatusValues = [...Object.values(attendanceStatus)] 
