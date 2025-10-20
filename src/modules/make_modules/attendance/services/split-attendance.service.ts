import AppError from "../../../../errors/AppError";
import type { TEmployee, TShift } from "../../employee/employee.interface";
import { durationCalculationInMinutes } from "../../employee/utils";
import type { AttendanceParams } from "../attendance.interface";
import { Attendance, AttendenceStatus } from "../attendance.model";
import {
  checkTimeBetweenOneHour,
  checkTodayAttendance,
  createOrUpdateFirstCheckIn,
} from "../attendance.service";

export function splitShiftValidator(employeeWorkshift: TShift) {
  if (!employeeWorkshift.first_time) {
    throw new AppError(400, "Employee Work Shift Not Properly Configured");
  }

  if (!employeeWorkshift.second_time) {
    throw new AppError(400, "Employee Work Shift Not Properly Configured");
  }

  if (typeof employeeWorkshift.grace_time !== "number") {
    throw new AppError(400, "Employee Work Shift Not Properly Configured");
  }
  if (isNaN(employeeWorkshift.grace_time)) {
    throw new AppError(400, "Employee Work Shift Not Properly Configured");
  }

  const { start_time, end_time } = employeeWorkshift.first_time;
  // console.log(start_time,end_time)
  const { start_time: second_start_time, end_time: second_end_time } =
    employeeWorkshift.second_time;
  return { start_time, end_time, second_start_time, second_end_time };
}

export async function createOrUpdateSecondCheckOut({
  employee,
  secondCurrentTime,
  location,
  remarks,
  duration,
  attendanceType,
  events,
}: {
  employee: TEmployee;
  secondCurrentTime: string;
  location: string;
  remarks: string;
  duration: number;
  attendanceType: AttendenceStatus;
  events: "check-in" | "check-out";
}) {
  try {
    // Step 1: Find the existing attendance record
    let attendance = await checkTodayAttendance({
      employee,
      // currentDate: new Date().toISOString(),
    });

    // Step 2: If no attendance document exists, create it with second check-out filled
    if (!attendance) {
      attendance = new Attendance({
        user_id: employee.user_id,
        company_id: employee.company_id,
        branch_id: employee.branch_id,
        attendance: [
          {
            type: AttendenceStatus.ABSENT,
            first_check_in: null,
            first_check_out: null,
            duration: 0,
            actual_attendance: AttendenceStatus.ABSENT,
          },
          {
            type: attendanceType,
            first_check_in: secondCurrentTime,
            first_check_out: null,
            duration: duration,
            actual_attendance: attendanceType,
          },
        ],
        location,
        remark: remarks,

        shiftName: employee.work_shift.shiftName,
        is_accepted: true,
        created_at: new Date(),
        updated_at: new Date(),
      });

      await attendance.save();
      return attendance;
    }
    const secondAttendance = attendance.attendance[1];
    // console.log(secondAttendance)
    // Step 3: If attendance exists but second entry is missing, add it

    if (!secondAttendance) {
      attendance.attendance[1] = {
        type: attendanceType,
        first_check_in: secondCurrentTime,
        first_check_out: null,
        duration: duration,
        actual_attendance: attendanceType,
      };
    } else {
      // Step 4: If second entry exists, update it
      //   secondAttendance.first_check_out = secondCurrentTime;
      if (events === "check-out" && secondAttendance.first_check_in) {
        secondAttendance.first_check_out = secondCurrentTime;
        secondAttendance.duration = durationCalculationInMinutes({
          start: secondCurrentTime,
          end: secondAttendance.first_check_in,
        });
      }
      secondAttendance.duration = durationCalculationInMinutes({
        start: secondCurrentTime,
        end: secondAttendance.first_check_in,
      });
    }

    // Step 5: Update other fields
    attendance.location = location;
    attendance.remark = remarks;
    attendance.is_accepted = true;
    attendance.updatedAt = new Date();
    attendance.shiftName = employee.work_shift.shiftName;

    await attendance.save();
    return attendance;
  } catch (error) {
    console.error("Error in createOrUpdateSecondCheckOut:", error);
    throw error;
  }
}

// Utility function
export async function handleSplitAttendance({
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
}: AttendanceParams) {
  if (isWithInOneHourOfFirstCheckIn) {
    console.warn("Before One Hour of First Check In");
    if (!firstCurrentTime) {
      throw new Error("First Current Time is required");
    }
    if (!remarks) {
      remarks = "";
    }
    return await createOrUpdateFirstCheckIn({
      employee,
      firstCurrentTime,
      location,
      remarks,
      attendanceType: AttendenceStatus.PRESENT,
      events: "check-in",
    });
  }

  if (isBetweenTwoHoursOfFirstCheckIN) {
    console.warn("Between Two Hours of First Check In Time");
    if (!firstCurrentTime) {
      throw new Error("First Current Time is required");
    }
    if (!remarks) {
      remarks = "";
    }
    return await createOrUpdateFirstCheckIn({
      employee,
      firstCurrentTime,
      location,
      remarks,
      attendanceType: AttendenceStatus.LATE,
      events: "check-in",
    });
  }
  // if (isBetweenTwoHoursOfFirstCheckIN) {
  //   console.warn("Between Two Hours of First Check In Time");
  //   if (!firstCurrentTime) {
  //     throw new Error("First Current Time is required");
  //   }
  //   if(!remarks){
  //     remarks = ''
  //   }
  //   return await createOrUpdateFirstCheckIn({
  //     employee,
  //     firstCurrentTime,
  //     location,
  //     remarks,
  //     attendanceType: AttendenceStatus.LATE,
  //     events: "check-in",
  //   });
  // }
  console.log(isBetweenFirstWorkTimes, isBetweenTwoHoursOfFirstCheckIN);
  if (isBetweenFirstWorkTimes) {
    if (!firstCurrentTime) {
      throw new Error("First Current Time is required");
    }
    if (!remarks) {
      remarks = "";
    }
    console.debug("Between Two Hours after First Check In Time");
    return await createOrUpdateFirstCheckIn({
      employee,
      firstCurrentTime,
      location,
      remarks,
      attendanceType: AttendenceStatus.LATE,
      events: "check-out",
    });
  }

  if (isWithInOneHourOfSecondCheckIn) {
    if (!secondCurrentTime) {
      throw new Error("First Current Time is required");
    }
    if (!remarks) {
      remarks = "";
    }
    console.log("Second Check In Time Within One Hour");
    return await createOrUpdateSecondCheckOut({
      employee,
      secondCurrentTime,
      location,
      remarks,
      duration: 0,
      attendanceType: AttendenceStatus.PRESENT,
      events: "check-in",
    });
  }

  if (isBetweenTwoHoursOfSecondCheckIN) {
    console.log("Between Two Hours of Second Check In");
    if (!secondCurrentTime) {
      throw new Error("First Current Time is required");
    }
    if (!remarks) {
      remarks = "";
    }
    return await createOrUpdateSecondCheckOut({
      employee,
      secondCurrentTime,
      location,
      remarks,
      duration: 0,
      attendanceType: AttendenceStatus.LATE,
      events: "check-in",
    });
  }
  // if (isBetweenTwoHoursOfSecondCheckIN) {
  //   console.log("Between Two Hours of Second Check In");
  //     if (!secondCurrentTime) {
  //     throw new Error("First Current Time is required");
  //   }
  //   if(!remarks){
  //     remarks = ''
  //   }
  //   return await createOrUpdateSecondCheckOut({
  //     employee,
  //     secondCurrentTime,
  //     location,
  //     remarks,
  //     duration: 0,
  //     attendanceType: AttendenceStatus.LATE,
  //     events: "check-in",
  //   });
  // }

  if (isBetweenSecondWorkTimes) {
    console.log("Between Second Work Times");
    if (!secondCurrentTime) {
      throw new Error("First Current Time is required");
    }
    if (!remarks) {
      remarks = "";
    }
    return await createOrUpdateSecondCheckOut({
      employee,
      secondCurrentTime,
      location,
      remarks,
      duration: 0,
      attendanceType: AttendenceStatus.LATE,
      events: "check-out",
    });
  }
  if (!firstCurrentTime) {
    throw new Error("First Current Time is required");
  }
  // console.log("No condition matched for attendance");
  throw new AppError(400, "It's not your work time");
}
export function splitShiftTimeCalculation({
  start_time,
  end_time,
  second_start_time,
  second_end_time,
  grace_time,
}: {
  grace_time: number;
  start_time: string;
  end_time: string;
  second_start_time: string;
  second_end_time: string;
}): {
  firstCurrentTime: string;
  isBetweenTwoHoursOfFirstCheckIN: boolean;
  isWithInOneHourOfFirstCheckIn: boolean;
  isBetweenFirstWorkTimes: boolean;
  secondCurrentTime: string;
  isBetweenTwoHoursOfSecondCheckIN: boolean;
  isWithInOneHourOfSecondCheckIn: boolean;
  isBetweenSecondWorkTimes: boolean;
} {
  const firstCheckInTime = checkTimeBetweenOneHour({
    checkInTime: start_time,
    graceTime: grace_time,
    checkOutTime: end_time,
  });

  const secondCheckInTime = checkTimeBetweenOneHour({
    checkInTime: second_start_time,
    graceTime: grace_time,
    checkOutTime: second_end_time,
  });
  const {
    // oneHourBeforeCheckIn: oneHourBeforeFirstCheckIn,
    currentTime: firstCurrentTime,
    inBetweenTwoHoursOfCheckIn: isBetweenTwoHoursOfFirstCheckIN,
    isWithinOneHour: isWithInOneHourOfFirstCheckIn,
    isBetweenWorkTimes: isBetweenFirstWorkTimes,
  } = firstCheckInTime;
  const {
    // oneHourBeforeCheckIn: oneHourBeforeSecondCheckIn,
    currentTime: secondCurrentTime,
    inBetweenTwoHoursOfCheckIn: isBetweenTwoHoursOfSecondCheckIN,
    isWithinOneHour: isWithInOneHourOfSecondCheckIn,
    isBetweenWorkTimes: isBetweenSecondWorkTimes,
  } = secondCheckInTime;
  console.log("First Check In Times", firstCheckInTime);
  console.log("Second Check In Times", secondCheckInTime);
  return {
    firstCurrentTime,
    isBetweenTwoHoursOfFirstCheckIN,
    isWithInOneHourOfFirstCheckIn,
    isBetweenFirstWorkTimes,
    secondCurrentTime,
    isBetweenTwoHoursOfSecondCheckIN,
    isWithInOneHourOfSecondCheckIn,
    isBetweenSecondWorkTimes,
  };
}
