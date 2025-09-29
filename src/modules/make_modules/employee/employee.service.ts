/* eslint-disable no-console */
import type { Types } from "mongoose";
import mongoose from "mongoose";

import { employeeSearchField } from "./employee.constant";
import { type TEmployee } from "./employee.interface";
import { EmployeeModel } from "./employee.model";
import queryBuilder from "../../../builder/queryBuilder";
import { UserModel } from "../../basic_modules/user/user.model";
import { Attendance, AttendenceStatus } from "../attendance/attendance.model";
import type { TBranch } from "../branch/branch.interface";
import type { TCompany } from "../company/company.inteface";
import { ConversationModel } from "../conversation/conversation.model";
import type { IUser } from "./../../basic_modules/user/user.interface";
import { monthRange } from "./utils";

const createEmployeeDB = async (payload: TCompany, creator_id: string) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const [createdUser] = await UserModel.create([payload], { session });
    const [createdEmployee] = await EmployeeModel.create(
      [{ ...payload, user_id: createdUser._id }],
      { session },
    );
    await UserModel.findByIdAndUpdate(
      createdUser._id,
      { $set: { employee: createdEmployee._id } },
      { new: true, session },
    );
    await ConversationModel.create(
      [
        {
          participants: [
            {
              user_id: createdUser._id,
              company_id: creator_id,
            },
          ],
          user_id: createdUser._id,
          company_id: creator_id,
        },
      ],
      { session },
    );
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
  const employeeQuery = new queryBuilder(
    EmployeeModel.find({ company_id: company_id })
      .populate("user_id")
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
    EmployeeModel.find({ company_id: company_id }),
  );
  const employees = (await employeeQuery.modelQuery.exec()) as TEmployee[];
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
      _id: user?._id,
      name: emp?.name,
      email: user?.email,
      employeId: emp.employeeId,
      branck: branch?.name || "N/A",
      designation: emp?.designation,
      shift: emp?.work_shift?.shiftName,
    };
  });
  return { pagination, employees: emplyee };
};

// type enum

async function getEmployeesById({
  employeeUserId,
  month,
}: {
  employeeUserId: Types.ObjectId | string;
  month: string;
}) {
  const { startOfMonth, endOfMonth } = monthRange(month);
  //  console.log(month,startOfMonth,endOfMonth)

  const employeeInfo = await EmployeeModel.findOne({ user_id: employeeUserId });
  const attendanceInfo = await Attendance.find({
    user_id: employeeUserId,
    createdAt: {
      $gte: startOfMonth,
      $lte: endOfMonth,
    },
  })
    .sort({ createdAt: -1 })
    .lean() // Convert to plain JavaScript object for better performance
    .limit(30);

  // if(employeeInfo.wo)
  const workShift = employeeInfo?.work_shift;
  const shiftName = workShift?.shiftName;

  let payableDay = 0;
  let absentCount = 0;
  let lateCount = 0;
  let leaveCount = 0;
  let holiday = 0;
  function countingAttendanceInfo({
    actualAttendanceType,
  }: {
    actualAttendanceType: AttendenceStatus;
  }) {
    if (
      actualAttendanceType === AttendenceStatus.PRESENT ||
      actualAttendanceType === AttendenceStatus.MANUAL_PRESENT
    ) {
      payableDay++;
    } else if (
      actualAttendanceType === AttendenceStatus.ABSENT ||
      actualAttendanceType === AttendenceStatus.MANUAL_ABSENT
    ) {
      absentCount++;
    } else if (actualAttendanceType === AttendenceStatus.LEAVE) {
      leaveCount++;
    } else if (actualAttendanceType === AttendenceStatus.HOLIDAY) {
      holiday++;
    } else {
      lateCount++;
    }
  }
  attendanceInfo.forEach((item) => {
    const firstAttendance = item.attendance[0].type;

    switch (shiftName) {
      case "free":
        countingAttendanceInfo({ actualAttendanceType: firstAttendance });

        break;
      case "intensive":
        countingAttendanceInfo({ actualAttendanceType: firstAttendance });
        // Handle day shift
        break;
      case "split":
        console.log(firstAttendance);
        countingAttendanceInfo({ actualAttendanceType: firstAttendance });

        // Handle night shift
        break;
      default:
        // Handle unknown shift
        break;
    }
  });
  // console.log(payableDay, absentCount, lateCount);
  return {
    stats: { leaveCount, holiday, lateCount, absentCount, payableDay },
    attendanceInfo,
    employeeInfo,
  };
}
// const thisMonth = new Date().getMonth()
// getEmployeesById({employeeUserId:"68ce4cfbe1b9c3e1d456d1d3",month:Month.September})
export const employeeService = {
  createEmployeeDB,
  myEmployeesDB,
  getEmployeesById,
};
