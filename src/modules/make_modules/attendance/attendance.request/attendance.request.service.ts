/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import moment from "moment";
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
import { UserModel } from "../../../basic_modules/user/user.model";
const { ObjectId } = Types;
const createAttendanceRequestDB = async (
  employee_id: Types.ObjectId,
  payload: TAttendanceRequest,
  user?: IUser,
) => {
  const attendenceReq: TAttendance | null = await Attendance.findOne({
    _id: payload.attendance_id,
    user_id: employee_id,
  });
  if (!attendenceReq) {
    throw new AppError(httpStatus.NOT_FOUND, " Attendance request not found ! ");
  }
  const data: TAttendanceRequest = {
    ...payload,
    employee_id: employee_id,
    company_id: attendenceReq.company_id,
    branch_id: attendenceReq.branch_id,
    attendance_id: payload.attendance_id,
    date: payload.date,
    remarks: payload.remarks,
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
  match.status = "pending";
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
      _id: request._id,
      date: attendance.createdAt,
      name: employee?.name,
      attendance_id: request.attendance._id,
      request_attendance: request.type,
      employeeId: employee.employeeId,
      email: user?.email,
      attendance: attendanceForShift,
      // date: attendance?.createdAt,
      remarks: request.remarks,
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
const acceptAttendanceRequest = async (requestId: string) => {
  // Step 1️⃣: Find the request
  const request = await AttendanceRequestModel.findById(requestId);
  if (!request) {
    throw new AppError(400, "Attendance request not found");
  }

  // Step 2️⃣: Find related employee
  const employee = await UserModel.findById(request.employee_id).populate("employee");
  if (!employee) {
    throw new AppError(404, "Employee not found");
  }

  // Step 3️⃣: Find related attendance record
  const attendance = (await Attendance.findById(request.attendance_id)) as any;
  if (!attendance) {
    throw new AppError(404, "Attendance record not found");
  }

  // Step 4️⃣: Determine shift behavior
  const employeeType = employee.employee_type; // "split" | "intensive" | "free"
  const attendanceType = request.type; // e.g., "present", "absent", etc.
  const remarks = request.remarks || "";
  const employeeInformation = employee.employee as TEmployee;

  if (!attendance.attendance || attendance.attendance.length === 0) {
    throw new AppError(404, "No attendance slots found");
  }
  console.log(employeeInformation);
  const employeeWorkShift = employeeInformation?.work_shift;
  // Step 5️⃣: Update based on employee type
  if (employeeWorkShift.shiftName === "split") {
    // Split shift: update both slots (morning & evening)
    attendance.attendance = attendance.attendance.map((slot: any) => ({
      ...slot,
      first_check_in: employee.shift_start_time,
      last_check_out: employee.shift_end_time,
      type: attendanceType,
    }));
  } else {
    // Single shift (intensive/free): update only the first slot
    if (attendance.attendance[0]) {
      attendance.attendance[0].first_check_in = employeeWorkShift.first_time?.start_time;
      attendance.attendance[0].first_check_out = employeeWorkShift.first_time?.end_time;
      attendance.attendance[0].type = attendanceType;
    }
  }

  // Step 6️⃣: Apply remarks and mark as accepted
  attendance.remark = remarks;
  attendance.is_accepted = true;

  // Step 7️⃣: Save updates
  await attendance.save();

  // Step 8️⃣: Optionally mark request as resolved or delete it
  await AttendanceRequestModel.findByIdAndDelete(requestId);

  return {
    message: "Attendance request accepted successfully",
    updatedAttendance: attendance,
  };
};

const rejectAttendanceRequest = async (requestId: string, reason?: string) => {
  // Step 1️⃣: Find the request
  const request = await AttendanceRequestModel.findById(requestId);
  if (!request) {
    throw new AppError(400, "Attendance request not found");
  }

  // Step 2️⃣: Ensure not already accepted/rejected
  if (request.status === "accepted") {
    throw new AppError(400, "Request already accepted");
  }
  if (request.status === "rejected") {
    throw new AppError(400, "Request already rejected");
  }

  // Step 3️⃣: Update the request status
  request.status = "rejected";

  // Step 4️⃣: Optionally store rejection reason
  if (reason) {
    request.remarks = reason;
  }

  await request.save();

  // ✅ Step 5️⃣: Do NOT modify the attendance record
  // (we keep attendance data as-is)

  return {
    message: "Attendance request rejected successfully",
    rejectedRequest: request,
  };
};

const getAttendanceRequestById = async (requestId: string) => {
  if (!Types.ObjectId.isValid(requestId)) {
    throw new Error("Invalid attendance request ID");
  }

  // ✅ Step 1: Fetch the attendance request
  const request = await AttendanceRequestModel.findById(requestId)
    .populate("company_id", "name email") // populate company info
    .populate("branch_id", "name") // optional: branch name
    .populate("employee_id", "name email employee_type") // employee info
    .lean();

  if (!request) {
    throw new Error("Attendance request not found");
  }

  // ✅ Step 2: Fetch the related attendance record
  const attendance = await Attendance.findById(request.attendance_id)
    .populate("user_id", "name email")
    .lean();

  if (!attendance) {
    throw new Error("Associated attendance record not found");
  }

  // ✅ Step 3: Combine and return both
  return {
    request,
    attendance,
  };
};

const getAttendanceRequestByAttendanceId = async (attendanceId: string, employee: any) => {
  if (!Types.ObjectId.isValid(attendanceId)) {
    throw new Error("Invalid attendance ID");
  }
  if (!employee) {
    throw new AppError(400, "employee not found");
  }
  // if()
  // if (!employee.has(work_shift)) {
  //   throw new AppError(400, "employee not found");
  // }
  // console.log(employee.work_shift);
  // console.log(employee);
  const work_shift = employee.employee.work_shift;
  // ✅ Step 1: Find attendance request using attendance_id
  let request = (await AttendanceRequestModel.findOne({ attendance_id: attendanceId })
    .populate("employee_id")
    .populate("attendance_id", "attendance")
    .lean()) as unknown as any;
  if (!request) {
    request = await Attendance.findById(attendanceId);
    // throw new Error("Attendance request not found for this attendance ID");
  }

  // ✅ Step 2: Get the related attendance document
  // const attendance = await Attendance.findById(attendanceId)
  //   .populate("user_id", "name email")
  //   .lean();

  // if (!attendance) {
  //   throw new Error("Attendance record not found");
  // }

  if (!request) {
    throw new AppError(400, "No attendance request found!");
  }
  if (!request.attendance_id) {
    throw new AppError(400, "No attendance request found!");
  }
  if (!request.attendance_id?.attendance.length) {
    throw new AppError(400, "No attendance request found!");
  }

  const result: any = {
    firstAttendance: null,
    secondAttendance: null,
  };

  const attendanceArray = request.attendance_id.attendance || [];

  if (attendanceArray.length >= 1) {
    const first = attendanceArray[0];
    result.firstAttendance = first;
    result.date = moment(result.createdAt).date();

    delete result.attendance;
  }

  if (work_shift.shiftName === "split" && attendanceArray.length >= 2) {
    const second = attendanceArray[1];
    const first = attendanceArray[0];
    result.firstAttendance = first;
    result.secondAttendance = second;
    result.day = moment(result.createdAt).format("dddd");
    result.date = moment(result.createdAt).date();
  }
  result.requested_type = request.type || "N/A";
  result.remarks = request.remarks || "N/A";
  result.status = request.status || "N/A";
  result.createdAt = request.createdAt;
  result.updatedAt = request.updatedAt;
  // ✅ Step 3: Combine both
  return {
    result,
    // attendance,
  };
};
export const attendanceRequestService = {
  createAttendanceRequestDB,
  allAttendanceRequestDB,
  acceptAttendanceRequest,
  rejectAttendanceRequest,
  getAttendanceRequestByAttendanceId,
};
