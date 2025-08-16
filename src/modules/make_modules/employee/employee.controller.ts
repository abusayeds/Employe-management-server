/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import { role } from "../../../utils/role";
import sendResponse from "../../../utils/sendResponse";
import { employeeService } from "./employee.service";


const createEmployee = catchAsync(async (req: any, res) => {
    const creator_id = req.user._id
    req.body.role = role?.employee
    req.body.is_email_verified = true
    const result = await employeeService.createEmployeeDB(req.body, creator_id);
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Employee created successfully.",
        data: result
    });
});

export const employeeController = {
    createEmployee
}