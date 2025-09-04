
import { work_Shift } from "../employee/employee.constant";
import { TAttendance } from "./attendance.interface";
import { AttendanceModel } from "./attendance.model";

const createAttendanceDB = async (payload: TAttendance | any) => {
    const shift_type = payload?.user?.work_shift?.shiftName
    const attendanchType = payload?.validateAttendanceInfo.type
    const checkInTime = payload?.validateAttendanceInfo.checkInTime

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    const attendanchData = {
        user_id: payload?.user?.user_id,
        company_id: payload?.user?.company_id,
        branch_id: payload.user?.branch_id,
        location: 'dhaka',
        attendance: [
            {
                type: attendanchType,
                first_check_in: checkInTime,
                actual_attendance: attendanchType
            }
        ]
    }
    let result;
    const todayAttendanch = await AttendanceModel.find({ createdAt: { $gte: startOfDay, $lte: endOfDay } });
    console.log(todayAttendanch);

    // if (shift_type === work_Shift.intensive || shift_type === work_Shift.free) {
    //     result = await AttendanceModel.create(attendanchData)
    // }

    return result
}

export const attendanceService = {
    createAttendanceDB
}