/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { holidayService } from "./holiday.service";
import { eventService } from "../event/event.service";


const createHoliday = catchAsync(async (req: any, res) => {
    const creator_id = req.user._id
    if (!req.body.type) {
        throw new AppError(httpStatus.BAD_REQUEST, "Type is required !")
    }

    if (req.body.type === "holiday") {
        const result = await holidayService.createHolidayDB(req.body, creator_id)
        sendResponse(res, {
            statusCode: httpStatus.CREATED,
            success: true,
            message: "Holiday created successfully ",
            data: result
        });
    } else if (req.body.type === "event") {
        const result = await eventService.createEventDB(req.body, creator_id)
        sendResponse(res, {
            statusCode: httpStatus.CREATED,
            success: true,
            message: "Event created successfully ",
            data: result
        });
    } else {
        throw new AppError(httpStatus.BAD_REQUEST, " Invalid Type : Type must be holiday or event")
    }

});
const companyAllHolidays = catchAsync(async (req: any, res) => {
    const company_id = req.user._id
    const result = await holidayService.companyAllHolidaysDB(company_id, req.query)
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: " all,s Holidays ",
        pagination: result.pagination,
        data: result.allHolidays,
    });
});

export const holidayController = {
    createHoliday,
    companyAllHolidays
}