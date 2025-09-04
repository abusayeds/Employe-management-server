/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { attendanceService } from "./attendance.service";

const createAttendance = catchAsync(async (req: any, res) => {
    const result = await attendanceService.createAttendanceDB(req.body)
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