/* eslint-disable @typescript-eslint/no-explicit-any */
/* @typescript-eslint/no-redundant-type-constituents */
import httpStatus from "http-status";
import type { PipelineStage } from "mongoose";
import { Types } from "mongoose";

import type { TLeaveRequest } from "./leaveRequest.interface";
import { LeaveRequestModel } from "./leaveRequest.model";
import AppError from "../../../errors/AppError";
import { role } from "../../../utils/role";
import type { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import type { TEmployee } from "../employee/employee.interface";
import { todayFromStartToEnd } from "../employee/utils";
import type { TLeaveInfo } from "../leave-Balance/laveBalace.model";
import { LeaveModel } from "../leave-Balance/laveBalace.model";
const { ObjectId } = Types;

const createLeaveRequestDB = async (
  payload: TLeaveRequest,
  user_id: string,
  leave_id: string,
  daysCount: number,
) => {
  const leave: TLeaveInfo | null = await LeaveModel.findById(leave_id);
  if (!leave) {
    throw new AppError(httpStatus.BAD_REQUEST, "Leave not found ");
  }
  const user: IUser | null = await UserModel.findById(user_id).populate({ path: "employee" });
  const employee = user?.employee as TEmployee;
  if (String(employee?.company_id) !== String(leave?.company_id)) {
    throw new AppError(httpStatus.NOT_FOUND, "You are not a valid employee in this company");
  }
  const year = new Date().getFullYear();
  const startOfYear = new Date(year, 0, 1);
  const endOfYear = new Date(year + 1, 0, 1);
  const findExistingLeave = await LeaveRequestModel.find({
    employee_id: user?.employee?._id,
    leave_id: leave_id,
    createdAt: { $gte: startOfYear, $lt: endOfYear },
    is_accepted: true,
  });

  if (findExistingLeave.length !== 0) {
    const totalDays = findExistingLeave.reduce((sum, leave) => sum + leave.daysCount, 0);
    const remaining_leaves = leave.leaves_balance - totalDays;

    if (daysCount > remaining_leaves) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        `You have only ${remaining_leaves} leaves remaining, but you requested ${daysCount} day(s).`,
      );
    }
  }

  const leavesData = {
    ...payload,
    type: leave.leaveType,
    leave_id: leave_id,
    branch_id: employee.branch_id,
    employee_id: user?.employee?._id,
    user_id: user_id,
    company_id: leave.company_id,
    daysCount: daysCount,
  };
  if (leave?.leaves_balance < daysCount) {
    throw new AppError(httpStatus.BAD_REQUEST, "Not enough leave balance");
  }
  const result = await LeaveRequestModel.create(leavesData);

  return result;
};

// const allRequestDB = async (id: string, userRole: string, query: Record<string, unknown>) => {
//     let leaveRequestQuery;
//     let totalDatas;
//     const currentPage = Number(query?.page) || 1;
//     const limit = Number(query.limit) || 10;

//     const searchQuery: any = {
//         status: 'pending',
//     };

//     // Adjust the search depending on the user's role
//     if (userRole === role.company_owner) {
//         searchQuery.company_id = id;
//         leaveRequestQuery = new queryBuilder(LeaveRequestModel.find(searchQuery).populate("employee_id").populate("user_id"), query).sort();
//         const { totalData } = await leaveRequestQuery.paginate(LeaveRequestModel.find(searchQuery));
//         console.log(searchQuery);

//         totalDatas = totalData;
//     } else {
//         searchQuery.branch_id = id;
//         leaveRequestQuery = new queryBuilder(LeaveRequestModel.find(searchQuery).populate("employee_id").populate("user_id"), query).sort();
//         const { totalData } = await leaveRequestQuery.paginate(LeaveRequestModel.find(searchQuery));
//         totalDatas = totalData;
//     }

//     const allRequest: TLeaveRequest[] = await leaveRequestQuery.modelQuery.exec();
//     const modifyRequest = allRequest.map((request: TLeaveRequest) => {
//         const user = request.user_id as IUser;
//         const employee = request.employee_id as TEmployee;
//         return {
//             _id: request._id,
//             name: employee.name,
//             employeeId: employee.employeeId,
//             phone_number: user.phone_number,
//             start_date: request.start_date,
//             end_date: request.end_date,
//         };
//     });

//     const pagination = leaveRequestQuery.calculatePagination({
//         totalData: totalDatas,
//         currentPage,
//         limit,
//     });

//     return { pagination, modifyRequest };
// };

const allRequestDB = async (id: any, userRole: string, query?: Record<string, unknown>) => {
  const match: any = { status: "pending" };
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
        from: "employees",
        localField: "employee_id",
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
        from: "users",
        localField: "user_id",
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
      $match: search,
    },
  ];

  const countPipeline = [...pipeline, { $count: "total" }];
  const countResult = await LeaveRequestModel.aggregate(countPipeline);
  const totalData = countResult.length > 0 ? countResult[0].total : 0;
  pipeline.push({ $skip: skip }, { $limit: limit });
  const res = await LeaveRequestModel.aggregate(pipeline);
  const totalPages = Math.ceil(totalData / limit);

  const modifyUser = res.map((request: any) => {
    const user = request.user as unknown as IUser;
    const employee = request.employee as unknown as TEmployee;
    return {
      name: employee.name,
      employeeId: employee.employeeId,
      email: user?.email,
      phone_number: user?.phone_number,
      start_date: request.start_date,
      end_date: request?.end_date,
      description: request?.description,
      type: request?.type,
      createdAt: request?.createdAt,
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
export async function checkTodaysLeave(employee: TEmployee) {
  const { startOfDay, endOfDay } = todayFromStartToEnd();
  return await LeaveModel.findOne({
    user_id: employee.user_id,
    start_date: { $lte: endOfDay },
    end_date: { $gte: startOfDay },
  });
}
export const leaveRequestService = {
  createLeaveRequestDB,
  allRequestDB,
  checkTodaysLeave,
};
