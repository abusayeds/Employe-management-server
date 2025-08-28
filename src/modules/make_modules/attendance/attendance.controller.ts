/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { UserModel } from "../../basic_modules/user/user.model";
import { attendanceService } from "./attendance.service";
import { chechAttendance } from "./attendance.validation";

const createAttendance = catchAsync(async (req: any, res) => {
    const result = attendanceService.createAttendanceDB(req.body)
    const user = await UserModel.findById(req?.user?._id).populate({
        path: "employee",
    });
    await chechAttendance(user)
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Leave request sent successfully.",
        data: result,
    });
});


export const attendanceController = {
    createAttendance
}