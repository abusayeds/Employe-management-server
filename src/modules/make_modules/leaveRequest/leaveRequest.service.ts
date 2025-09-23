import httpStatus from "http-status";
import AppError from "../../../errors/AppError";
import { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { TEmployee } from "../employee/employee.interface";
import { EmployeeModel } from "../employee/employee.model";
import { LeaveModel, TLeaveInfo } from "../leave-Balance/laveBalace.model";
import { TLeaveRequest } from "./leaveRequest.interface";
import { LeaveRequestModel } from "./leaveRequest.model";

const createLeaveRequestDB = async (payload: TLeaveRequest, user_id: string, leave_id: string, daysCount: number) => {
    const leave: TLeaveInfo | null = await LeaveModel.findById(leave_id)
    if (!leave) {
        throw new AppError(httpStatus.BAD_REQUEST, "Leave not found ")
    }

    const findEmployee: TEmployee | null = await EmployeeModel.findOne({ company_id: leave.company_id })
    //  find the employee to the specific company 
    if (!findEmployee || leave.company_id.toString() !== findEmployee.company_id.toString()) {
        throw new AppError(httpStatus.NOT_FOUND, "You are not a valid employee in this company")
    }
    const user: IUser | null = await UserModel.findById(user_id).populate({
        path: "employee",
    })
    const employee = user?.employee as TEmployee
    const year = new Date().getFullYear();
    const startOfYear = new Date(year, 0, 1);
    const endOfYear = new Date(year + 1, 0, 1);

    const findExistingLeave = await LeaveRequestModel.find({
        employee_id: user?.employee?._id,
        leave_id: leave_id,
        createdAt: { $gte: startOfYear, $lt: endOfYear }
    });

    if (findExistingLeave.length !== 0) {
        const totalDays = findExistingLeave.reduce((sum, leave) => sum + leave.daysCount, 0);
        const remaining_leaves = leave.leaves_balance - totalDays;

        if (daysCount > remaining_leaves) {
            throw new AppError(
                httpStatus.BAD_REQUEST,
                `You have only ${remaining_leaves} leaves remaining, but you requested ${daysCount} day(s).`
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
        daysCount: daysCount
    }
    if (leave?.leaves_balance < daysCount) {
        throw new AppError(httpStatus.BAD_REQUEST, `Not enough leave balance`);
    }
    const result = await LeaveRequestModel.create(leavesData)

    return result
}

export const leaveRequestService = {
    createLeaveRequestDB
}