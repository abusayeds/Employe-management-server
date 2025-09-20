import { employeeService } from './employee.service';
/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import { Types } from "mongoose";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import { role } from "../../../utils/role";
import sendResponse from "../../../utils/sendResponse";
import { TNotification } from "../../basic_modules/notifications/notification.interface";
import { NotificationModel } from "../../basic_modules/notifications/notification.model";
import { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { TBranch } from "../branch/branch.interface";
import { TCompany } from "../company/company.inteface";
import { PurchasePlanModel } from '../purchasePlan/purchase-plan.model';
import { TEmployee } from "./employee.interface";
import { EmployeeModel } from './employee.model';


const createEmployee = catchAsync(async (req: any, res) => {
    const creator_id = req.user._id
    const creator_role = req.user.role
    const findCompanyOrBranch = await UserModel.findById(creator_id)
    if (!findCompanyOrBranch) {
        throw new AppError(httpStatus.NOT_FOUND, `${creator_role === role.branch ? "Branch not found" : "Company not found"} `);
    }
    if (creator_role === role.branch) {
        const user: IUser = await UserModel.findById(creator_id).populate("branch")
        const findBranch = user.branch as TBranch
        req.body.branch_id = creator_id
        req.body.company_id = findBranch.company_id
    } else {
        req.body.company_id = creator_id
    }
    req.body.role = role?.employee
    req.body.is_email_verified = true
    const result: TEmployee = await employeeService.createEmployeeDB(req.body, creator_id,);
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Employee created successfully.",
        data: result
    });

    await PurchasePlanModel.findOneAndUpdate(
        { company_id: result.company_id },
        { $inc: { employee_limit: -1 } },
        { new: true }
    );

    const totalEmployee = await EmployeeModel.countDocuments({ company_id: result.company_id })
    await EmployeeModel.findByIdAndUpdate(result._id, { employeeId: totalEmployee + 1 }, { new: true })


    const findCompany: IUser = await UserModel.findById(result.company_id).populate("company")
    if (findCompany?.company && result) {
        const company = findCompany.company as TCompany;
        const payload: TNotification = {
            notify_to: role.super_admin,
            sender_id: [creator_id],
            title: 'New Employee Created',
            target_id: company.collaborator_id as Types.ObjectId || null,
            details: `A new employee, ${result.name} , has been added to  ${company.name}.`
        }
        const createNotification = await NotificationModel.create(payload)
        console.log(`Notification  log: ${createNotification} `);
    }

});
const myEmployees = catchAsync(async (req: any, res) => {
    const company_id = req.user._id
    const results = await employeeService.myEmployeesDB(req.query, company_id)
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Employees  list retrieved successfully",
        pagination: results.pagination,
        data: results.employees
    });


});
export const employeeController = {
    createEmployee
    , myEmployees,
}