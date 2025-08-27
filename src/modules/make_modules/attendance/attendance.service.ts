import { TAttendance } from "./attendance.interface";

const createAttendanceDB = async (payload: TAttendance) => {
    console.log(payload);

}

export const attendanceService = {
    createAttendanceDB
}