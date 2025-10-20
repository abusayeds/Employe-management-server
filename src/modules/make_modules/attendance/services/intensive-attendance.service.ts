import type { TEmployee } from "../../employee/employee.interface";
import { durationCalculationInMinutes } from "../../employee/utils";
import type { TAttendance } from "../attendance.interface";
import { AttendenceStatus } from "../attendance.model";
import { createAttendance } from "../attendance.service";

type IntensiveAttendanceParams = {
  employee: TEmployee;
  currentTime: string;
  location: string;
  firstAttendance?: TAttendance["attendance"][0];
  isWithinOneHour: boolean;
  inBetweenTwoHoursOfCheckIn: boolean;
  isBetweenWorkTimes: boolean;
};

export async function handleIntensiveAttendance({
  employee,
  currentTime,
  location,
  firstAttendance,
  isWithinOneHour,
  inBetweenTwoHoursOfCheckIn,
  isBetweenWorkTimes,
}: IntensiveAttendanceParams) {
  const baseDuration = durationCalculationInMinutes({
    start: currentTime,
    end: firstAttendance?.first_check_in,
  });

  if (isWithinOneHour) {
    return await createAttendance({
      employee,
      currentTime,
      attendanceType: AttendenceStatus.PRESENT,
      attendanceInfo: {
        location,
        remark: "",
        is_accepted: false,
        shiftName: employee.work_shift.shiftName,
      },
      duration: baseDuration,
    });
  }

  if (inBetweenTwoHoursOfCheckIn) {
    return await createAttendance({
      employee,
      currentTime,
      attendanceType: AttendenceStatus.LATE,
      attendanceInfo: {
        location,
        remark: "",
        is_accepted: false,
        shiftName: employee.work_shift.shiftName,
      },
      duration: baseDuration,
    });
  }

  if (isBetweenWorkTimes) {
    console.log("Between Work Times");
    return await createAttendance({
      employee,
      currentTime,
      attendanceType: AttendenceStatus.LATE,
      attendanceInfo: {
        location,
        remark: "",
        is_accepted: true,

        shiftName: employee.work_shift.shiftName,
      },
      duration: baseDuration,
      events: "check-out",
    });
  }

  // Default fallback
  return await createAttendance({
    employee,
    currentTime,
    attendanceType: AttendenceStatus.ABSENT,
    attendanceInfo: {
      location,
      remark: "",
      is_accepted: true,

      shiftName: employee.work_shift.shiftName,
    },
    duration: baseDuration,
    events: "check-out",
  });
}
