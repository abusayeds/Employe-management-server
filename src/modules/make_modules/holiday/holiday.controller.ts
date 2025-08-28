/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { holidayService } from "./holiday.service";

const createHoliday = catchAsync(async (req: any, res) => {
    const creator_id = req.user._id
    const result = await holidayService.createHolidayDB(req.body, creator_id)
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Holiday created successfully ",
        data: result
    });
});

export const holidayController = {
    createHoliday
}