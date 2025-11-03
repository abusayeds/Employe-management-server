/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-unused-vars */
import moment from "moment";
import { Types } from "mongoose";
import cron from "node-cron";

import type {
  AttendanceInformationUpdateParams,
  CheckLeaveParams,
  CreateAttendanceParams,
  TAttendance,
  TimeCalculationOutput,
  TimeCalculationParams,
  TimeInfoReturnType,
  UpdateFirstCheckInParams,
} from "./attendance.interface";
import { Attendance, AttendenceStatus } from "./attendance.model";
import AppError from "../../../errors/AppError";
import { logger } from "../../../logger/logger";
import { UserModel } from "../../basic_modules/user/user.model";
import type { TEmployee, WeekDay } from "../employee/employee.interface";
import { durationCalculationInMinutes, monthRange, todayFromStartToEnd } from "../employee/utils";
import { EventOrHolidayModel } from "../eventOrHoliday/eventOrHoliday.model";
import { LeaveRequestModel } from "../leaveRequest/leaveRequest.model";
import { checkTodaysLeave } from "../leaveRequest/leaveRequest.service";
import { handleFreeAttendance } from "./services/free-attendance.service";
import { handleIntensiveAttendance } from "./services/intensive-attendance.service";
import {
  handleSplitAttendance,
  splitShiftTimeCalculation,
  splitShiftValidator,
} from "./services/split-attendance.service";
import { EmployeeModel } from "../employee/employee.model";

export async function createAttendance({
  employee,
  currentTime,
  attendanceType,
  attendanceInfo,
  duration,
  events = "check-in",
}: CreateAttendanceParams) {
  const attendance = await checkTodayAttendance({
    employee,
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
function attendanceInfo({
  employee,
  startOfDay,
  attendanceType,
  shiftName,
}: AttendanceInformationUpdateParams) {
  const attendances = [
    {
      type: attendanceType,
      first_check_in: null,
      actual_attendance: attendanceType,
      duration: 0,
    },
  ];
  if (shiftName === "split") {
    attendances.push({
      type: attendanceType,
      first_check_in: null,
      actual_attendance: attendanceType,
      duration: 0,
    });
  }

  return {
    company_id: employee.company_id,
    branch_id: employee.branch_id,
    user_id: employee.user_id,
    attendance: attendances,
    location: "Not Checked In",
    remark: "Not Checked In",
    is_accepted: false,
    created_at: new Date(startOfDay),
    updated_at: new Date(startOfDay),
  };
}
export function createAutoMaticAbsentAttendanceBatch(
  employees: TEmployee[],
  startOfDay: string,
  leaveIds: Set<string>,
) {
  const currentDay = moment().format("dddd") as unknown as WeekDay;
  const attendances = employees.flatMap((employee) => {
    if (!employee.company_id || !employee.user_id || !startOfDay) {
      throw new AppError(400, "Employee Data Not Found");
    }
    const shiftName = employee.work_shift?.shiftName || "Regular";
    const isWeekend = employee.weekEnd.includes(currentDay);

    const employeeAttendances: unknown[] = [];

    const empId = employee.user_id?.toString();
    // Priority: LEAVE > WEEKEND > SPLIT > ABSENT
    if (empId && leaveIds.has(empId)) {
      employeeAttendances.push(
        attendanceInfo({
          employee,
          startOfDay,
          attendanceType: AttendenceStatus.LEAVE,
          shiftName,
        }),
      );
    }
    // Weekend record
    if (isWeekend) {
      // console.log("Here is weekend");
      employeeAttendances.push(
        attendanceInfo({
          employee,
          startOfDay,
          attendanceType: AttendenceStatus.WEEKEND,
          shiftName,
        }),
      );
    }

    // Split shift record
    if (shiftName === "split") {
      employeeAttendances.push(
        attendanceInfo({
          employee,
          startOfDay,
          attendanceType: AttendenceStatus.ABSENT, // ⚠️ Or maybe AttendenceStatus.SPLIT?
          shiftName,
        }),
      );
    } else {
      employeeAttendances.push(
        attendanceInfo({
          employee,
          startOfDay,
          attendanceType: AttendenceStatus.ABSENT,
          shiftName,
        }),
      );
    }

    return employeeAttendances;
  });
  return attendances;
}

export async function createOrUpdateFirstCheckIn({
  employee,
  firstCurrentTime,
  location,
  remarks,
  attendanceType,
  events,
}: UpdateFirstCheckInParams) {
  try {
    // Check for existing attendance record
    let attendance = await checkTodayAttendance({
      employee,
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
        ],
        location,
        remark: remarks,

        shiftName: employee.work_shift.shiftName,
        is_accepted: false,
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
      }
      existingFirstAttendance.duration = durationCalculationInMinutes({
        start: firstCurrentTime,
        end: existingFirstAttendance.first_check_in,
      });
    }
    attendance.location = location;
    attendance.remark = remarks;
    attendance.is_accepted = true;

    ((attendance.shiftName = employee.work_shift.shiftName), (attendance.updatedAt = new Date()));
    await attendance.save();

    return attendance;
  } catch (error) {
    console.error("Error in createOrUpdateFirstCheckIn:", error);
    throw new AppError(400, "Failed to create or update attendance");
  }
}

export async function checkTodayAttendance({ employee }: { employee: TEmployee }) {
  const { startOfDay, endOfDay } = todayFromStartToEnd();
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
}: TimeCalculationParams): TimeCalculationOutput {
  const timeRightNow = moment();
  const currentTime = timeRightNow.format("HH:mm:ss");
  let providedTime = moment(checkInTime, "HH:mm:ss");
  providedTime = providedTime.add(graceTime, "minutes");
  const checkOutMoment = moment(checkOutTime, "HH:mm:ss");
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
      status: "accepted",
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
  const todaysRecord = await checkTodayAttendance({ employee });
  logger.info("Employee Info", employee);
  // console.log)
  const holidays = await EventOrHolidayModel.findOne({
    company_id: employee.company_id,
    start_date: { $lte: currentDate },
    end_date: { $gte: currentDate },
  });
  logger.info(`Holidays ${currentDate} && end date : ${currentDate}`, holidays);
  // console.log("hOLIDAYS", holidays);
  const checkLeaves = await checkEmployeeLeave({
    company_id,
    branch_id,
    user_id,
    employee_id: employee._id,
    currentDate,
  });
  const firstAttendance = todaysRecord?.attendance[0];

  const isPreviousAttendanceComplete = firstAttendance ? true : false;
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
          shiftName: employee.work_shift.shiftName,
        },
        duration: 0,
      });
    }
    if (holidays) {
      // console.log(holidays);
      return await createAttendance({
        employee,
        currentTime,
        attendanceType: AttendenceStatus.HOLIDAY,
        attendanceInfo: {
          location,
          remark: "",
          is_accepted: false,
          shiftName: employee.work_shift.shiftName,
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
          shiftName: employee.work_shift.shiftName,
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
          shiftName: employee.work_shift.shiftName,
        },
        duration: 0,
      });
    }

    if (shiftName === "free") {
      if (!todaysRecord) {
        return await handleFreeAttendance({
          employee,
          currentTime,
          location,
          firstAttendance,
          attendanceType: AttendenceStatus.PRESENT,
        });
      }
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
      const { start_time, end_time, second_start_time, second_end_time } =
        splitShiftValidator(employeeWorkshift);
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
cron.schedule("30 23 * * *", async () => {
  console.log("Runs Now");
  await insertAbsentLeaveAndWeekandsRegularly();
});

async function insertAbsentLeaveAndWeekandsRegularly() {
  logger.info("📅 Running insertAbsentLeaveAndWeekandsRegularly cron job...");
  const { startOfDay, endOfDay } = todayFromStartToEnd();
  logger.info(`Start of Day: ${startOfDay.toISOString()} | End of Day: ${endOfDay.toISOString()}`);
  console.time("Query Takes");
  const employees = await EmployeeModel.find({}).select(
    "employee_id user_id company_id branch_id work_shift weekEnd",
  );
  const attendances = await Attendance.find({
    user_id: { $in: employees.map((emp) => emp.user_id) },
    createdAt: {
      $gte: startOfDay,
      $lte: endOfDay,
    },
  }).select("user_id");
  console.log(attendances);
  const leavesOfEmployees = await LeaveRequestModel.find({
    status: "accepted",
    start_date: { $lte: endOfDay }, // leave starts before or on the end of the day
    end_date: { $gte: startOfDay }, // leave ends after or on the start of the day
  }).select("employee_id user_id company_id branch_id ");
  const leaveIds = new Set(leavesOfEmployees.map((emp) => emp.user_id?.toString()));
  const checkedInEmployeeIds = attendances.map((att) => att.user_id.toString());
  const notCheckedInEmployees = employees.filter(
    (emp) => !checkedInEmployeeIds.includes(emp.user_id.toString()),
  );
  const result = createAutoMaticAbsentAttendanceBatch(
    notCheckedInEmployees as TEmployee[],
    startOfDay.toISOString(),
    leaveIds,
  );
  logger.info(`Total Absent Records to Insert: ${result.length}`);
  console.timeEnd("Query Takes");
  // return result;
  await Attendance.insertMany(result, { ordered: false });
}
// insertAbsentLeaveAndWeekandsRegularly().then((res) => console.log(res));
async function attendanceCharts({
  companyId,
  dateRange,
  branchId,
}: {
  companyId: Types.ObjectId | string;
  dateRange: number;
  branchId?: Types.ObjectId | string;
}) {
  const dbQuery: {
    company_id?: Types.ObjectId;
    branch_id?: Types.ObjectId;
  } = {};
  if (companyId) {
    dbQuery.company_id = new Types.ObjectId(companyId);
  } else {
    dbQuery.branch_id = new Types.ObjectId(branchId);
  }
  const month = moment().format("MMMM");
  const { startOfMonth, endOfMonth } = monthRange(month, new Date().getFullYear());
  let start = startOfMonth;
  let end = endOfMonth;
  if (dateRange === 7 || dateRange === 15) {
    end = moment().endOf("day").toDate();
    start = moment().subtract(dateRange, "days").startOf("day").toDate();
  }
  const employeeCount = await EmployeeModel.countDocuments(dbQuery);
  const attendances = await Attendance.find({
    ...dbQuery,
    createdAt: {
      $gte: start,
      $lte: end,
    },
  })
    .sort({ createdAt: -1 })
    .lean(); // Convert to plain JavaScript object for better performance
  // .limit(30);
  // const percentage = 0;
  const attendancePercentage: Map<string, { present: number; percentage: number }> = new Map();
  attendances.forEach((item: TAttendance) => {
    const attendanceInfo = item.attendance[0]; // first record of the day
    const dateKey = `${item.createdAt.getDate()?.toString()}-${item.createdAt.getMonth()?.toString()}-${item.createdAt.getFullYear()?.toString()}`;
    if (!dateKey) {
      return;
    }
    // Get existing record or initialize
    const current = attendancePercentage.get(dateKey) || { present: 0, percentage: 0 };
    // Count present
    if (attendanceInfo?.type === AttendenceStatus.PRESENT) {
      current.present += 1;
      current.percentage = (current.present / employeeCount) * 100;
    }

    attendancePercentage.set(dateKey, current);
  });
  // console.log(attendancePercentage);
  return attendancePercentage;
}

// attendanceCharts({ companyId: "68e9e1c800e238917eb6badc", dateRange: 30 });
export const attendanceService = {
  checkAttendance,
  attendanceCharts,
  checkTodayAttendance,
};
