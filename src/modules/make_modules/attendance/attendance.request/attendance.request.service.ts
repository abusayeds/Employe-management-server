/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import type { PipelineStage } from "mongoose";
import { Types } from "mongoose";

import AppError from "../../../../errors/AppError";
import { role } from "../../../../utils/role";
import type { IUser } from "../../../basic_modules/user/user.interface";
import type { TEmployee } from "../../employee/employee.interface";
import type { TAttendance } from "../attendance.interface";
import { Attendance } from "../attendance.model";
import type { TAttendanceRequest } from "./attendance.interface";
import AttendanceRequestModel from "./attendance.request.model";
const { ObjectId } = Types;
const createAttendanceRequestDB = async (
  employee_id: Types.ObjectId,
  payload: TAttendanceRequest,
) => {
  const attendenceReq: TAttendance | null = await Attendance.findOne({
    _id: payload.attendance_id,
    user_id: employee_id,
  });
  if (!attendenceReq) {
    throw new AppError(httpStatus.NOT_FOUND, " Attendance request not found ! ");
  }
  if (attendenceReq.attendance.length === 2) {
    if (
      !payload.which_shift ||
      (payload.which_shift !== "first" && payload.which_shift !== "second")
    ) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please provide a valid which_shift value: 'first' or 'second'.",
      );
    }
  } else {
    if (payload.which_shift) {
      throw new AppError(httpStatus.BAD_REQUEST, "The 'which_shift' field is not applicable.");
    }
  }

  const data: TAttendanceRequest = {
    ...payload,
    employee_id: employee_id,
    company_id: attendenceReq.company_id,
    branch_id: attendenceReq.branch_id || null,
    attendance_id: payload.attendance_id,
  };

  const result = await AttendanceRequestModel.create(data);

  return result;
};

const allAttendanceRequestDB = async (
  id: any,
  userRole: string,
  query?: Record<string, unknown>,
) => {
  const match: any = {};
  if (userRole === role.company_owner || userRole === role.inspector) {
    match.company_id = new ObjectId(id);
  }
  if (userRole === role.branch) {
    match.branch_id = new ObjectId(id);
  }
  let search = {};
  if (query?.name) {
    search = { "employee.name": { $regex: query?.name, $options: "i" } };
  }
  if (query?.employeeId) {
    search = { "employee.employeeId": Number(query?.employeeId) };
  }

  const page = Number(query?.page) || 1;
  const limit = Number(query?.limit) || 10;
  const skip = (page - 1) * limit;

  const pipeline: PipelineStage[] = [
    { $match: match },
    {
      $lookup: {
        from: "users",
        localField: "employee_id",
        foreignField: "_id",
        as: "user",
      },
    },
    {
      $unwind: {
        path: "$user",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "employees",
        localField: "user.employee",
        foreignField: "_id",
        as: "employee",
      },
    },
    {
      $unwind: {
        path: "$employee",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "attendances",
        localField: "attendance_id",
        foreignField: "_id",
        as: "attendance",
      },
    },
    {
      $unwind: {
        path: "$attendance",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $match: search,
    },
  ];
  const countPipeline = [...pipeline, { $count: "total" }];
  const countResult = await AttendanceRequestModel.aggregate(countPipeline);
  const res = await AttendanceRequestModel.aggregate(pipeline);
  const totalData = countResult.length > 0 ? countResult[0].total : 0;
  pipeline.push({ $skip: skip }, { $limit: limit });
  const totalPages = Math.ceil(totalData / limit);
  const modifyUser = res.map((request: any) => {
    const user = request.user as IUser;
    const employee = request.employee as TEmployee;
    const attendance = request.attendance as TAttendance;
    const attendanceForShift =
      request?.which_shift === "first"
        ? attendance.attendance[0]
        : request?.which_shift === "second"
          ? attendance.attendance[1]
          : attendance.attendance[0];
    return {
      name: employee?.name,
      Request_attendance: request.type,
      employeeId: employee.employeeId,
      email: user?.email,
      attendance: attendanceForShift,
    };
  });
  return {
    data: modifyUser,
    pagination: {
      totalPage: totalPages,
      currentPage: page,
      prevPage: page - 1,
      nextPage: page + 1,
      totalData: totalData,
    },
  };
};
export const attendanceRequestService = {
  createAttendanceRequestDB,
  allAttendanceRequestDB,
};
