/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import { role } from "../../../utils/role";
import sendResponse from "../../../utils/sendResponse";
import { checkEmailExists, checkEmailFormat } from "../../../utils/utils";
import { branchService } from "./branch.service";

const createBranch = catchAsync(async (req: any, res) => {

    const companyId = req.user._id;

    const { email } = req.body;
    if (!email) {
        throw new AppError(httpStatus.BAD_REQUEST,
            "email is required.",
        );
    }
    await checkEmailFormat(email)
    await checkEmailExists(email);
    req.body.role = role.branch
    req.body.is_email_verified = true
    const result = await branchService.creteBranchDB(req.body, companyId);
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Brance created successfully.",
        data: result
    });
});

export const branchController = {
    createBranch,
};