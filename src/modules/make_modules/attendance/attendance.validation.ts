/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction } from "express";
import moment from "moment";
import { UserModel } from "../../basic_modules/user/user.model";
import { HolidayModel } from "../holiday/holiday.model";

//  enum: ['Late', 'Absent', 'Present', 'Weekend', 'Holiday', 'Leave'],
export const chechAttendance = async (req: Request | any, next: NextFunction) => {
    const user = await UserModel.findById(req?.user?._id).populate({
        path: "employee",
    });

    let attendanceType
    const currentDate = moment().format('YYYY-MM-DD HH:mm:ss');
    const currentDay = moment().format('dddd');
    // console.log(currentDate);

    // =====>  check weekend  <===== 
    if (user?.employee?.weekand.includes(currentDay)) {
        attendanceType = 'Weekend';
    }

    // =====>  check Holiday  <===== 
    const existingHoliday = await HolidayModel.findOne({ company_id: user.employee.company_id, dates: { $in: currentDate } });
    if (existingHoliday) {
        attendanceType = 'Holiday';
    }


    // // console.log(existingHoliday);
    console.log(attendanceType);
    // // console.log(currentDay);
    console.log(user?.employee);
    next()
}
