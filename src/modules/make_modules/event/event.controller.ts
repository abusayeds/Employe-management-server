/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { eventService } from "./event.service";

const companyAllEvents = catchAsync(async (req: any, res) => {
    const company_id = req.user._id
    const result = await eventService.companyAllEventsDB(company_id, req.query)
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: " all,s Holidays ",
        pagination: result.pagination,
        data: result.allEvents,
    });
});

export const EventController = {
    companyAllEvents
}