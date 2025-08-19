/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { LeaveModel } from "./laveBalace.model";


const createLeaves = catchAsync(async (req: any, res) => {
    const creator_id = req.user._id
    const result = await LeaveModel.create({ ...req.body, company_id: creator_id })
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Leaves  created successfully.",
        data: result
    });
});

export const leavesController = {
    createLeaves
}