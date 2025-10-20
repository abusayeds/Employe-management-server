import { durationCalculationInMinutes } from "../../employee/utils";
import type { FreeAttendanceTypeParams } from "../attendance.interface";
import { AttendenceStatus } from "../attendance.model";
import { createAttendance } from "../attendance.service";

export async function handleFreeAttendance({
  employee,
  currentTime,
  location,
  firstAttendance,
  attendanceType,
}: FreeAttendanceTypeParams) {
  const baseDuration = durationCalculationInMinutes({
    start: currentTime,
    end: firstAttendance?.first_check_in,
  });

  // Case 1: No attendance type set yet
  if (!attendanceType) {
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

  // Case 2: Already PRESENT → next action is check-out
  if (attendanceType === AttendenceStatus.PRESENT) {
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
      events: "check-out",
    });
  }

  // Default fallback
  console.log("No matching attendanceType logic, returning null");
  return null;
}
