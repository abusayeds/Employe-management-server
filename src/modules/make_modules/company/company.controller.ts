/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import { role } from "../../../utils/role";
import sendResponse from "../../../utils/sendResponse";
import { companyService } from "./company.service";

const createCompany = catchAsync(async (req: any, res) => {
    const creator_id = req.user._id;
    const creator_role = req.user.role;
    req.body.role = role?.company_owner
    req.body.is_email_verified = true
    const result = await companyService.createCompanyDB(req.body, creator_id, creator_role);
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Company created successfully.",
        data: result
    });
});

export const companyController = {
    createCompany
}
