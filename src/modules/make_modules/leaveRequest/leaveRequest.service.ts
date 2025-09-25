import httpStatus from "http-status";

import type { TLeaveRequest } from "./leaveRequest.interface";
import { LeaveRequestModel } from "./leaveRequest.model";
import queryBuilder from "../../../builder/queryBuilder";
import AppError from "../../../errors/AppError";
import { role } from "../../../utils/role";
import type { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import type { TEmployee } from "../employee/employee.interface";
import type { TLeaveInfo } from "../leave-Balance/laveBalace.model";
import { LeaveModel } from "../leave-Balance/laveBalace.model";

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

const allRequestDB = async (id: string, userRole: string, query: Record<string, unknown>) => {
    let leaveRequestQuery
    let totalDatas
    const currentPage = Number(query?.page) || 1;
    const limit = Number(query.limit) || 10;
    if (userRole === role.company_owner) {
        leaveRequestQuery = new queryBuilder(LeaveRequestModel.find({ company_id: id, status: 'pending' }).populate("employee_id").populate("user_id"), query).sort()
        const { totalData } = await leaveRequestQuery.paginate(LeaveRequestModel.find({ company_id: id }))
        totalDatas = totalData
    } else {
        leaveRequestQuery = new queryBuilder(LeaveRequestModel.find({ branch_id: id, status: 'pending' }).populate("employee_id").populate("user_id"), query).sort()
        const { totalData } = await leaveRequestQuery.paginate(LeaveRequestModel.find({ branch_id: id }))
        totalDatas = totalData
    }
    const allRequest: TLeaveRequest[] = await leaveRequestQuery.modelQuery.exec()
    const modifyRequest = allRequest.map((request: TLeaveRequest) => {
        const user = request.user_id as IUser
        const employee = request.employee_id as TEmployee
        return {
            _id: request._id,
            name: employee.name,
            employeeId: employee.employeeId,
            phone_number: user.phone_number,
            start_date: request.start_date,
            end_date: request.end_date
        };
    });

    const pagination = leaveRequestQuery.calculatePagination({
        totalData: totalDatas,
        currentPage,
        limit,
    });
    return { pagination, modifyRequest, };
}


export const leaveRequestService = {
    createLeaveRequestDB,
    allRequestDB,
};
