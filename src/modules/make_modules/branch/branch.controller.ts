/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import { Types } from "mongoose";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import { role } from "../../../utils/role";
import sendResponse from "../../../utils/sendResponse";
import { checkEmailExists, checkEmailFormat } from "../../../utils/utils";
import { TNotification } from "../../basic_modules/notifications/notification.interface";
import { NotificationModel } from "../../basic_modules/notifications/notification.model";
import { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { TCompany } from "../company/company.inteface";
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
    const findCompany: IUser = await UserModel.findById(companyId).populate("company")

    if (findCompany?.company && result) {
        const company = findCompany.company as TCompany;
        const payload: TNotification = {
            notify_to: role.super_admin,
            sender_id: [companyId],
            title: 'New Branch Created',
            target_id: company.collaborator_id as Types.ObjectId || null,
            details: `A new branch, ${result.name} , has been added to  ${company.name}.`
        }
        const createNotification = await NotificationModel.create(payload)
        console.log(`Notification  log : ${createNotification}`);
    }

});

export const branchController = {
    createBranch,
};