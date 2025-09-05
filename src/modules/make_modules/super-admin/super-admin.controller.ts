import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { superAdminService } from './super-admin.service';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const superAdminDashboard = catchAsync(async (req, res) => {
    const result = await superAdminService.superAdminDashboardDB()
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Get super admin dashboard data ! ",
        data: result
    });
});
const superAdminCompanyList = catchAsync(async (req, res) => {
    const result = await superAdminService.superAdminCompanyListDB(req.query)
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Get all companies",
        pagination: result.pagination,
        data: result.companyList
    });
});

export const superAdminController = {
    superAdminDashboard,
    superAdminCompanyList,
}