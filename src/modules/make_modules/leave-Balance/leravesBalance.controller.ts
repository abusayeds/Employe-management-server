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
const companyLeaves = catchAsync(async (req: any, res) => {
    const creator_id = req.user._id
    console.log(req.user);

    const result = await LeaveModel.find({ company_id: creator_id })
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: " companyes all leaves .",
        data: result
    });
});

const updateLeave = catchAsync(async (req: any, res) => {
    const creator_id = req.user._id;
    const { id } = req.params;
    const updateData = req.body;
    const result = await LeaveModel.findOneAndUpdate(
        { _id: id, company_id: creator_id },
        updateData,
        { new: true }
    );
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Leave updated successfully.",
        data: result
    });
});

const deleteLeave = catchAsync(async (req: any, res) => {
    const creator_id = req.user._id;
    const { id } = req.params;
    const result = await LeaveModel.findOneAndDelete({ _id: id, company_id: creator_id });
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Leave deleted successfully.",
        data: result
    });
});

export const leavesController = {
    createLeaves,
    companyLeaves,
    updateLeave,
    deleteLeave
}