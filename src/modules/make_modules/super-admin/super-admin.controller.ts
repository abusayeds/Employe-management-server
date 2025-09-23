import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { branchService } from "../branch/branch.service";
import { CollaboratorService } from "../collaborator/collaborator.service";
import { companyService } from "../company/company.service";
import { superAdminService } from './super-admin.service';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const superAdminDashboard = catchAsync(async (req, res) => {
    const year = Number(req.query.year)
    const result = await superAdminService.superAdminDashboardDB(year)
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Get super admin dashboard data ! ",
        data: result
    });
});
const companyList = catchAsync(async (req, res) => {
    const result = await companyService.companyListDB(req.query)
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Get all companies",
        pagination: result.pagination,
        data: result.companyList
    });
});

const companyDetails = catchAsync(async (req, res) => {
    const { company_id } = req.params
    const result = await companyService.companyDetailsDB(company_id, req.query)
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Get all company details ",
        data: result
    });
});
const branchDetails = catchAsync(async (req, res) => {
    const { branch_id } = req.params
    const result = await branchService.branchDetailsDB(branch_id, req.query)
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Get all branch details ",
        data: result
    });
});
const allCollaborators = catchAsync(async (req, res) => {
    const result = await CollaboratorService.allCollaboratorsDB(req.query)
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Get all all Collaborators details ",
        pagination: result.pagination,
        data: {
            totalColaborator: result.totalColaborator,
            totalCommission: result.totalCommission,
            allCollaborators: result.allCollaborators
        }
    });
});

export const superAdminController = {
    superAdminDashboard,
    companyList,
    companyDetails,
    branchDetails,
    allCollaborators
}