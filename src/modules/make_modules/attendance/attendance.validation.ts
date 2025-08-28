/* eslint-disable @typescript-eslint/no-explicit-any */
import moment from "moment";
//  enum: ['Late', 'Absent', 'Present', 'Weekend', 'Holiday', 'Leave'],
export const chechAttendance = async (user: any) => {
    let attendanceType;
    const currentDate = moment().startOf('day');
    const currentDay = moment().format('dddd');
    //  check weekend
    if (user?.employee?.weekand.includes(currentDay)) {
        attendanceType = 'Weekend';
        return
    }

    // check Holiday

    console.log(currentDate);


    // console.log(user);
}
