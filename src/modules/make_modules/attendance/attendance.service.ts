/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-unused-vars */
import moment from "moment";
import type { Types } from "mongoose";
import cron from "node-cron";

import AppError from "../../../errors/AppError";
import { UserModel } from "../../basic_modules/user/user.model";
import type { TEmployee } from "../employee/employee.interface";
import { EmployeeModel } from "../employee/employee.model";
import { durationCalculationInMinutes } from "../employee/utils";
import { EventOrHolidayModel } from "../eventOrHoliday/eventOrHoliday.model";
import { LeaveModel } from "../leave-Balance/laveBalace.model";
import { LeaveRequestModel } from "../leaveRequest/leaveRequest.model";
import type { CheckLeaveParams, TimeInfoReturnType } from "./attendance.interface";
import { Attendance, AttendenceStatus } from "./attendance.model";
import { handleFreeAttendance } from "./services/free-attendance.service";
import { handleIntensiveAttendance } from "./services/intensive-attendance.service";
import {
  handleSplitAttendance,
  splitShiftTimeCalculation,
  splitShiftValidator,
} from "./services/split-attendance.service";

export async function createAttendance({
  employee,
  currentTime,
  attendanceType,
  attendanceInfo,
  duration,
  events = "check-in",
}: {
  employee: TEmployee;
  currentTime: string;
  duration: number;
  events?: "check-in" | "check-out";
  attendanceType: AttendenceStatus;
  attendanceInfo: { location: string; remark: string; is_accepted: boolean };
}) {
  const attendance = await checkTodayAttendance({
    employee,
    currentDate: new Date().toISOString(),
  });

  // If not found, create new
  if (!attendance) {
    return await Attendance.create({
      company_id: employee.company_id,
      branch_id: employee.branch_id,
      user_id: employee.user_id,
      attendance: {
        type: attendanceType,
        first_check_in: currentTime,
        actual_attendance: attendanceType,
        duration: duration,
      },
      ...attendanceInfo,
    });
  }
  const firstAttendance = attendance.attendance[0];
  if (events === "check-out" && firstAttendance.first_check_in) {
    attendance.attendance[0].first_check_out = currentTime;
    attendance.attendance[0].duration = durationCalculationInMinutes({
      start: currentTime,
      end: attendance.attendance[0].first_check_in,
    });
  }
  await attendance.save();
  return attendance;
}

// async function createSplitAttendance(
//   { employee, currentTime, attendanceType, attendanceInfo }:
//     { employee: TEmployee, currentTime: string, attendanceType: AttendenceStatus, attendanceInfo: { location: string, remark: string, is_accepted: boolean } }
// ) {
//   const attendance = new Attendance({
//     company_id: employee.company_id,
//     branch_id: employee.branch_id,
//     user_id: employee.user_id,
//     attendance: {
//       type: attendanceType,
//       second_check_in: currentTime,
//       actual_attendance: attendanceType,
//     },
//     ...attendanceInfo
//   });
// }

export async function createOrUpdateFirstCheckIn({
  employee,
  firstCurrentTime,
  location,
  remarks,
  attendanceType,
  events,
}: {
  employee: TEmployee;
  firstCurrentTime: string;
  location: string;
  remarks: string;
  attendanceType: AttendenceStatus;
  events: "check-in" | "check-out";
}) {
  try {
    // Check for existing attendance record
    let attendance = await checkTodayAttendance({
      employee,
      currentDate: new Date().toISOString(),
    });

    // If not found, create new
    if (!attendance) {
      attendance = new Attendance({
        user_id: employee.user_id,
        company_id: employee.company_id,
        branch_id: employee.branch_id,
        attendance: [
          {
            type: attendanceType,
            first_check_in: firstCurrentTime,
            first_check_out: null,
            duration: 0,
            actual_attendance: attendanceType,
          },
          //   {
          //     type: null,
          //     first_check_in: null,
          //     first_check_out: null,
          //     duration: 0,
          //     actual_attendance: null,
          //   }
        ],
        location,
        remark: remarks,
        is_accepted: true,
        created_at: new Date(),
        updated_at: new Date(),
      });
      if (events === "check-out" && attendance.attendance[0].first_check_in) {
        attendance.attendance[0].first_check_out = firstCurrentTime;
        // attendance
        attendance.attendance[0].duration = durationCalculationInMinutes({
          start: firstCurrentTime,
          end: attendance.attendance[0].first_check_in,
        });
      }
      // console.log(attendance)
      await attendance.save();
      return attendance;
    }

    const existingFirstAttendance = attendance.attendance[0];
    if (events === "check-in" && !existingFirstAttendance.first_check_in) {
      existingFirstAttendance.first_check_in = firstCurrentTime;
      existingFirstAttendance.actual_attendance = attendanceType;
      existingFirstAttendance.type = attendanceType;
    } else {
      console.log("first check out", events);
      if (
        events === "check-out" &&
        !existingFirstAttendance.first_check_in &&
        !existingFirstAttendance.first_check_out &&
        !existingFirstAttendance.type
      ) {
        // console.log(firstCurrentTime,events)
        existingFirstAttendance.first_check_in = firstCurrentTime;
        existingFirstAttendance.actual_attendance = attendanceType;
        existingFirstAttendance.type = attendanceType;
      } else if (
        events === "check-out" &&
        existingFirstAttendance.first_check_in &&
        !existingFirstAttendance.first_check_out
      ) {
        existingFirstAttendance.first_check_out = firstCurrentTime;
        // existingFirstAttendance.actual_attendance = attendanceType;
        // existingFirstAttendance.type = attendanceType;
      }
      // Duplicate Check-out Prevention
      // existingFirstAttendance.first_check_out= firstCurrentTime
      existingFirstAttendance.duration = durationCalculationInMinutes({
        start: firstCurrentTime,
        end: existingFirstAttendance.first_check_in,
      });
      //  console.log(existingFirstAttendance.duration)
    }
    attendance.location = location;
    attendance.remark = remarks;
    attendance.is_accepted = true;
    attendance.updated_at = new Date();
    // console.log(events,attendance)
    await attendance.save();

    return attendance;
  } catch (error) {
    console.error("Error in createOrUpdateFirstCheckIn:", error);
    throw new AppError(400, "Failed to create or update attendance");
  }
}

export async function checkTodayAttendance({
  employee,
  currentDate,
}: {
  employee: TEmployee;
  currentDate: string;
}) {
  const startOfDay = new Date(currentDate);
  startOfDay.setHours(0, 0, 0, 0); // Start time at 00:00:00 for currentDate

  const endOfDay = new Date(currentDate);
  endOfDay.setHours(23, 59, 59, 999);
  return await Attendance.findOne({
    user_id: employee.user_id,
    company_id: employee.company_id,
    createdAt: {
      $gte: startOfDay,
      $lte: endOfDay,
    },
  });
}

export function checkTimeBetweenOneHour({
  checkInTime,
  graceTime,
  checkOutTime,
}: {
  checkInTime: string;
  graceTime: number;
  checkOutTime: string;
}): {
  isWithinOneHour: boolean;
  inBetweenTwoHoursOfCheckIn: boolean;
  currentTime: string;
  oneHourBeforeCheckIn: string;
  isBetweenWorkTimes: boolean;
} {
  const timeRightNow = moment();
  const currentTime = timeRightNow.format("HH:mm:ss");
  // Provided time (static)
  let providedTime = moment(checkInTime, "HH:mm:ss");
  // console.log("Provided Time  : =",providedTime.format("HH:mm:ss"))
  providedTime = providedTime.add(graceTime, "minutes");
  const checkOutMoment = moment(checkOutTime, "HH:mm:ss");
  // const oneHourAfterCheckoutMoment = moment(checkOutMoment).add(1, "hours")
  console.log(checkOutMoment.format("HH:mm:ss"));
  // One hour before provided time
  const oneHourBeforeCheckIn = moment(providedTime).subtract(1, "hours");
  const afterTwoHours = moment(providedTime).add(2, "hours");
  const isWithinOneHour = timeRightNow.isBetween(
    oneHourBeforeCheckIn,
    providedTime,
    undefined,
    "[]",
  );

  // In Work Hours
  const isBetweenWorkTimes = timeRightNow.isBetween(providedTime, checkOutMoment, undefined, "[]");
  console.log(providedTime, checkOutMoment, isBetweenWorkTimes, "Is Between Work Times");
  const inBetweenTwoHoursOfCheckIn = timeRightNow.isBetween(
    providedTime,
    afterTwoHours,
    "minute",
    "[]",
  );

  return {
    isWithinOneHour,
    currentTime,
    oneHourBeforeCheckIn: oneHourBeforeCheckIn.format("HH:mm:ss"),
    isBetweenWorkTimes,
    inBetweenTwoHoursOfCheckIn,
  };
}

export async function checkEmployeeLeave({
  company_id,
  branch_id,
  user_id,
  employee_id,
  currentDate,
}: CheckLeaveParams) {
  try {
    const leave = await LeaveRequestModel.findOne({
      company_id,
      branch_id,
      user_id,
      employee_id,
      start_date: { $lte: currentDate },
      end_date: { $gte: currentDate },
    });

    return leave; // null if not found
  } catch (error) {
    console.error("Error checking employee leave:", error);
    throw error;
  }
}
export function timeInfo(employee: TEmployee): TimeInfoReturnType {
  return {
    company_id: employee.company_id as Types.ObjectId,
    branch_id: employee.branch_id as Types.ObjectId,
    user_id: employee.user_id as Types.ObjectId,
    currentTime: moment().format("HH:mm:ss"),
    timeRightNow: moment(),
    shiftName: employee.work_shift.shiftName,
    employeeWorkshift: employee.work_shift,
    currentDate: moment().format("YYYY-MM-DD HH:mm:ss"),
    currentDay: moment().format("dddd"),
  };
}

export async function checkTodaysLeave(employee: TEmployee) {
  return await LeaveModel.findOne({
    user_id: employee.user_id,
    start_date: { $lte: moment().endOf("day").toDate() },
    end_date: { $gte: moment().startOf("day").toDate() },
  });
}
async function checkAttendance({
  userId,
  location,
  remarks,
}: {
  userId: string;
  location: string;
  remarks: string;
}) {
  const user = await UserModel.findById(userId).populate({
    path: "employee",
  });

  const employee = user.employee;
  const {
    currentDate,
    currentDay,
    shiftName,
    company_id,
    branch_id,
    user_id,
    currentTime,
    employeeWorkshift,
  } = timeInfo(employee as TEmployee);

  // Find today's attendance for the user
  const todaysRecord = await checkTodayAttendance({ employee, currentDate });

  const holidays = await EventOrHolidayModel.findOne({
    company_id: employee.company_id,
    start_date: { $lte: currentDate },
    end_date: { $gte: currentDate },
  });

  const checkLeaves = await checkEmployeeLeave({
    company_id,
    branch_id,
    user_id,
    employee_id: employee._id,
    currentDate,
  });
  const firstAttendance = todaysRecord?.attendance[0];

  const isPreviousAttendanceComplete = firstAttendance ? true : false;
  console.log("Here is shiftname", firstAttendance);
  if (!todaysRecord || isPreviousAttendanceComplete) {
    if (employee.weekEnd.includes(currentDay)) {
      return await createAttendance({
        employee,
        currentTime,
        attendanceType: AttendenceStatus.WEEKEND,
        attendanceInfo: {
          location,
          remark: "",
          is_accepted: false,
        },
        duration: 0,
      });
    }
    if (holidays) {
      return await createAttendance({
        employee,
        currentTime,
        attendanceType: AttendenceStatus.HOLIDAY,
        attendanceInfo: {
          location,
          remark: "",
          is_accepted: true,
        },
        duration: 0,
      });
    }
    if (checkLeaves) {
      return await createAttendance({
        employee,
        currentTime,
        attendanceType: AttendenceStatus.LEAVE,
        attendanceInfo: {
          location,
          remark: "",
          is_accepted: false,
        },
        duration: 0,
      });
    }
    // Check if today is a leave day for the employee
    const isTodayLeave = await checkTodaysLeave(employee);

    if (isTodayLeave) {
      return await createAttendance({
        employee,
        currentTime,
        attendanceType: AttendenceStatus.LEAVE,
        attendanceInfo: {
          location,
          remark: "",
          is_accepted: false,
        },
        duration: 0,
      });
    }

    // console.log("Shift name",shiftName)
    if (shiftName === "free") {
      const attendaceType = firstAttendance?.type as AttendenceStatus | null | undefined;
      if (!attendaceType) {
        throw new AppError(400, "Attendance Type Not Found");
      }
      return await handleFreeAttendance({
        employee,
        currentTime,
        location,
        firstAttendance,
        attendanceType: attendaceType,
      });
    } else if (shiftName === "intensive") {
      const { currentTime, inBetweenTwoHoursOfCheckIn, isWithinOneHour, isBetweenWorkTimes } =
        checkTimeBetweenOneHour({
          checkInTime: employeeWorkshift.start_time,
          graceTime: employeeWorkshift.grace_time,
          checkOutTime: employeeWorkshift.end_time,
        });
      const firstAttendance = todaysRecord?.attendance[0];
      if (!employeeWorkshift.start_time || !employeeWorkshift.end_time) {
        throw new AppError(400, "Employee Work Shift Not Properly Configured");
      }
      return await handleIntensiveAttendance({
        employee,
        currentTime,
        location,
        firstAttendance,
        isWithinOneHour,
        inBetweenTwoHoursOfCheckIn,
        isBetweenWorkTimes,
      });
    } else {
      // const { start_time, end_time, second_start_time, second_end_time } = splitShiftValidator(employeeWorkshift)
      console.log("Coming");
      const { start_time, end_time, second_start_time, second_end_time } =
        splitShiftValidator(employeeWorkshift);
      //  console.log("Time",start_time, end_time, second_start_time, second_end_time)
      const {
        firstCurrentTime,
        isBetweenTwoHoursOfFirstCheckIN,
        isWithInOneHourOfFirstCheckIn,
        isBetweenFirstWorkTimes,
        secondCurrentTime,
        isBetweenTwoHoursOfSecondCheckIN,
        isWithInOneHourOfSecondCheckIn,
        isBetweenSecondWorkTimes,
      } = splitShiftTimeCalculation({
        grace_time: employeeWorkshift.grace_time,
        start_time,
        end_time,
        second_start_time,
        second_end_time,
      });
      // console.log(splitShiftTimeCalculation({ grace_time: employeeWorkshift.grace_time, start_time, end_time, second_start_time, second_end_time }))
      return await handleSplitAttendance({
        employee,
        firstCurrentTime,
        secondCurrentTime,
        location,
        remarks,
        isWithInOneHourOfFirstCheckIn,
        isBetweenTwoHoursOfFirstCheckIN,
        isBetweenFirstWorkTimes,
        isWithInOneHourOfSecondCheckIn,
        isBetweenTwoHoursOfSecondCheckIN,
        isBetweenSecondWorkTimes,
      });
    }
  }
}
cron.schedule("* * * * *", async () => {
  console.log("This task runs every Second");
  const attendanceChecker = await EmployeeModel.find({});
  // console.log(attendanceChecker);

  // const attendanceChecker =
  // You can replace this with whatever task you need to run.
});

// checkAttendance({userId:"68b970bcbfab6d802edd5e43",location:"Dhaka",remarks:''})
export const attendanceService = {
  // createAttendanceDB,
  checkAttendance,
  // createAttendance
};
