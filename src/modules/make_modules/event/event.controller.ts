/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { eventService } from "./event.service";

const createEvent = catchAsync(async (req: any, res) => {
    const creator_id = req.user._id
    const result = await eventService.createEventDB(req.body, creator_id)
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Event  created successfully ",
        data: result
    });
});

export const EventController = {
    createEvent
}