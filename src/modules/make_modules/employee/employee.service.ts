/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-console */
import moment from "moment";
import mongoose, { Types } from "mongoose";
import { string } from "zod";

import { employeeSearchField } from "./employee.constant";
import { type TEmployee } from "./employee.interface";
import { EmployeeModel } from "./employee.model";
import queryBuilder from "../../../builder/queryBuilder";
import { UserModel } from "../../basic_modules/user/user.model";
import { Attendance, AttendenceStatus } from "../attendance/attendance.model";
import type { TBranch } from "../branch/branch.interface";
import type { TCompany } from "../company/company.inteface";
import type { IUser } from "./../../basic_modules/user/user.interface";
import type { UpdateEmployeeDTO } from "./dto/updateEmployeeDto";
import { calculateDuration, monthRange } from "./utils";
import AppError from "../../../errors/AppError";

const createEmployeeDB = async (payload: TCompany, creator_id: string) => {
  const session = await mongoose.startSession();
  console.log(creator_id);
  session.startTransaction();
  try {
    const [createdUser] = await UserModel.create([payload], { session });
    if (payload.branch) {
      payload.branch_id = payload.branch;
    }
    const [createdEmployee] = await EmployeeModel.create(
      [{ ...payload, user_id: createdUser._id }],
      { session },
    );
    await UserModel.findByIdAndUpdate(
      createdUser._id,
      { $set: { employee: createdEmployee._id } },
      { new: true, session },
    );
    // await ConversationModel.create(
    //   [
    //     {
    //       participants: [
    //         {
    //           user_id: createdUser._id,
    //           company_id: creator_id,
    //         },
    //       ],
    //       user_id: createdUser._id,
    //       company_id: creator_id,
    //     },
    //   ],
    //   { session },
    // );
    await session.commitTransaction();
    await session.endSession();
    return createdEmployee;
  } catch (error) {
    console.log(error);
    await session.abortTransaction();
    await session.endSession();
    throw error;
  }
};

const myEmployeesDB = async (query: Record<string, unknown>, company_id: string) => {
  const dbQuery: {
    company_id?: string;
    user_id?: Types.ObjectId | string;
    branch_id?: Types.ObjectId | string;
  } = {
    company_id: company_id,
  };
  if (query._id) {
    dbQuery.user_id = new mongoose.Types.ObjectId(query._id as string);
  }
  if (query.branch) {
    delete dbQuery.company_id;
    dbQuery.branch_id = new mongoose.Types.ObjectId(query.branch as string);
  }
  console.log(dbQuery);
  // console.log(dbQuery);
  const employeeQuery = new queryBuilder(
    EmployeeModel.find(dbQuery)
      .populate("user_id")
      // .populate("branch_id")
      .populate({
        path: "branch_id",
        select: "branch",
        populate: {
          path: "branch",
        },
      })
      .select("-password -isVerify"),
    query,
  )
    .search(employeeSearchField)
    .sort();
  const { totalData } = await employeeQuery.paginate(
    EmployeeModel.find(dbQuery).populate({
      path: "user_id",
      match: { isDeleted: false },
    }),
  );
  const employees = (await employeeQuery.modelQuery.exec()) as TEmployee[];

  const totalEmployees = await EmployeeModel.countDocuments(dbQuery);
  console.log(employees);
  const currentPage = Number(query?.page) || 1;
  const limit = Number(query.limit) || 10;
  const pagination = employeeQuery.calculatePagination({
    totalData,
    currentPage,
    limit,
  });
  const emplyee = employees.map((emp: TEmployee) => {
    const user = emp?.user_id as IUser;
    const userBranch = emp?.branch_id as IUser;
    const branch = userBranch?.branch as TBranch;
    return {
      _id: user?._id || "",
      name: user?.name || "",
      email: user?.email,
      employeId: emp.employeeId,
      branch: branch || "N/A",
      designation: emp?.designation,
      work_shift: emp?.work_shift,
      address: emp?.address,
    };
  });
  console.log(emplyee);
  return { pagination, employees: emplyee, totalEmployees };
};

// type enum
async function getEmployeesById({
  employeeUserId,
  month,
  year,
}: {
  employeeUserId: Types.ObjectId | string;
  month: string | number;
  year: number;
}) {
  const monthName = moment()
    .month(Number(month) - 1)
    .format("MMMM");
  // console.log(mont)
  const { startOfMonth, endOfMonth } = monthRange(monthName, year);

  const employeeInfo = await EmployeeModel.findOne({ user_id: employeeUserId })
    .populate("user_id")
    .lean();
  console.log(employeeInfo, employeeUserId);
  if (!employeeInfo) {
    throw new Error("Employee not found.");
  }
  console.log(startOfMonth, endOfMonth);
  const attendanceInfo = await Attendance.find({
    user_id: employeeUserId,
    createdAt: {
      $gte: startOfMonth,
      $lte: endOfMonth,
    },
  })
    .sort({ createdAt: 1 })
    .lean()
    .limit(31); // One full month max

  // Counters
  let payableDay = 0;
  let presentCount = 0;
  let absentCount = 0;
  let lateCount = 0;
  let leaveCount = 0;
  let holiday = 0;

  const workShift = employeeInfo?.work_shift;
  const shiftName = workShift?.shiftName || "free";

  function countAttendance({ actualAttendanceType }: { actualAttendanceType: AttendenceStatus }) {
    switch (actualAttendanceType) {
      case AttendenceStatus.PRESENT:
      case AttendenceStatus.MANUAL_PRESENT:
        payableDay++;
        presentCount++;
        break;
      case AttendenceStatus.ABSENT:
      case AttendenceStatus.MANUAL_ABSENT:
        absentCount++;
        break;
      case AttendenceStatus.LEAVE:
        leaveCount++;
        break;
      case AttendenceStatus.HOLIDAY:
        holiday++;
        break;
      default:
        payableDay++;
        lateCount++;
        break;
    }
  }

  // Loop through each attendance record
  const attendanceProcessed = attendanceInfo.map((record) => {
    const result: any = {
      ...record,
      firstAttendance: null,
      secondAttendance: null,
    };

    const attendanceArray = record.attendance || [];

    if (attendanceArray.length >= 1) {
      const first = attendanceArray[0];
      result.firstAttendance = first;
      result.date = moment(result.createdAt).date();

      delete result.attendance;
      countAttendance({ actualAttendanceType: first?.type });
    }

    if (shiftName === "split" && attendanceArray.length >= 2) {
      const second = attendanceArray[1];
      const first = attendanceArray[0];
      result.firstAttendance = first;
      result.secondAttendance = second;
      result.day = moment(result.createdAt).format("dddd");
      result.date = moment(result.createdAt).date();

      countAttendance({ actualAttendanceType: second?.type });
    }

    return result;
  });

  return {
    stats: {
      payableDay,
      absentCount,
      lateCount,
      leaveCount,
      holiday,
      presentCount,
    },
    attendanceInfo: attendanceProcessed,
    employeeInfo,
  };
}

export async function updateEmployeeInfo(employeeId: string, data: UpdateEmployeeDTO) {
  console.log(data);
  if (!Types.ObjectId.isValid(employeeId)) {
    throw new Error("Invalid employee ID");
  }

  const employee = (await EmployeeModel.findOne({ user_id: employeeId })) as unknown as any;
  if (!employee) {
    throw new AppError(404, "Employee not found");
  }

  // ✅ Basic field updates
  if (data.name) {
    employee.name = data.name;
  }
  if (data.role) {
    employee.role = data.role;
  }
  if (data.designation) {
    employee.designation = data.designation;
  }
  if (data.address) {
    employee.address = data.address;
  }
  if (data.weekEnd) {
    employee.weekEnd = data.weekEnd;
  }
  if (typeof data.is_active === "boolean") {
    employee.is_active = data.is_active;
  }
  if (data.branch) {
    employee.branch_id = data.branch;
  }

  // ✅ Handle work shift update
  if (data.work_shift) {
    const ws = data.work_shift;

    // Ensure work_shift exists (it’s required in your schema)
    if (!employee.work_shift) {
      employee.work_shift = {} as any;
    }

    if (ws.shiftName) {
      employee.work_shift.shiftName = ws.shiftName;
    }
    if (ws.grace_time !== undefined) {
      employee.work_shift.grace_time = ws.grace_time;
    }

    const recalcDuration = (slot?: { start_time?: string; end_time?: string }) => {
      if (slot?.start_time && slot?.end_time) {
        return calculateDuration(slot.start_time, slot.end_time);
      }
      return undefined;
    };

    if (ws.first_time) {
      if (!employee.work_shift.first_time) {
        employee.work_shift.first_time = {} as any;
      }
      employee.work_shift.first_time = {
        ...employee.work_shift.first_time,
        ...ws.first_time,
      };
      employee.work_shift.first_time.duration = recalcDuration(employee.work_shift.first_time);
    }

    if (ws.second_time) {
      if (!employee.work_shift.second_time) {
        employee.work_shift.second_time = {} as any;
      }
      employee.work_shift.second_time = {
        ...employee.work_shift.second_time,
        ...ws.second_time,
      };
      employee.work_shift.second_time.duration = recalcDuration(employee.work_shift.second_time);
    }

    if (ws.start_time) {
      employee.work_shift.start_time = ws.start_time;
    }
    if (ws.end_time) {
      employee.work_shift.end_time = ws.end_time;
    }

    if (employee.work_shift.start_time && employee.work_shift.end_time) {
      employee.work_shift.duration = calculateDuration(
        employee.work_shift.start_time,
        employee.work_shift.end_time,
      );
    }
  }
  console.log(employee);
  await employee.save();
  return employee;
}
// const thisMonth = new Date().getMonth()
// getEmployeesById({employeeUserId:"68ce4cfbe1b9c3e1d456d1d3",month:Month.September})
export const employeeService = {
  createEmployeeDB,
  myEmployeesDB,
  getEmployeesById,
  updateEmployeeInfo,
};
