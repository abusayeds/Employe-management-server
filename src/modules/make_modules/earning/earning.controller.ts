/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { earningService } from "./earning.service";

const getEarningHistory = catchAsync(async (req: any, res) => {
    const id = req.user._id;
    const role = req.user?.role
    const result = await earningService.getEarningHistoryDB(id, role, req.query);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Event or Holiday updated successfully.",
        pagination: result.pagination,
        data: result.data
    });
});

export const earniongController = {
    getEarningHistory
}