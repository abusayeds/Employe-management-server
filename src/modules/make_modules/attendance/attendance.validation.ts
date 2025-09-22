/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction } from "express";
import moment from "moment";
import { UserModel } from "../../basic_modules/user/user.model";
import { attendanceStatus } from "./attendanch.utils";


//  enum: ['Late', 'Absent', 'Present', 'Weekend', 'Holiday', 'Leave'],
export const chechAttendance = async (req: Request | any, next: NextFunction) => {
    const user = await UserModel.findById(req?.user?._id).populate({
        path: "employee",
    });
    const currentDate = moment().format('YYYY-MM-DD HH:mm:ss');
    const currentDay = moment().format('dddd');


    // =====>  check weekend  <===== 
    if (user?.employee?.weekand?.includes(currentDay)) {
        req.body.user = {
            user_id: user?.employee?.user_id,
            company_id: user?.employee?.company_id,
            branch_id: user?.employee?.branch_id || null,
            work_shift: user?.employee?.work_shift
        }
        req.body.validateAttendanceInfo = {
            type: attendanceStatus.weekend,
            checkInTime: currentDate
        }
        return next()
    }
    // =====>  check Holiday  <===== 
    // const existingHoliday = await HolidayModel.findOne({ company_id: user.employee.company_id, dates: { $in: currentDate } });
    // if (existingHoliday) {
    //     attendanceType = 'Holiday';
    // }


    // // console.log(existingHoliday);
    // console.log(attendanceType);
    // // console.log(currentDay);

    next()
}
