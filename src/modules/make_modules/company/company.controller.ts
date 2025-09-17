/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import { role } from "../../../utils/role";
import sendResponse from "../../../utils/sendResponse";
import { TNotification } from "../../basic_modules/notifications/notification.interface";
import { NotificationModel } from "../../basic_modules/notifications/notification.model";
import { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { TCollaborator } from "../collaborator/collaborator.interface";
import { TCompany } from "./company.inteface";
import { companyService } from "./company.service";

const createCompany = catchAsync(async (req: any, res) => {
    const creator_id = req.user._id;
    const creator_role = req.user.role;
    req.body.role = role?.company_owner
    req.body.is_email_verified = true
    const result: TCompany = await companyService.createCompanyDB(req.body, creator_id, creator_role);
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Company created successfully.",
        data: result
    });
    const user: IUser = await UserModel.findById(creator_id).populate("collaborator")

    if (user?.collaborator && result && creator_role === role.collaborator) {
        const collaborator = user.collaborator as TCollaborator
        const payload: TNotification = {
            notify_to: role.super_admin,
            sender_id: [creator_id],
            title: "New Company Created",
            details: `A new comapany, ${result.name}, has been added to ${collaborator.name}.`
        }
        const createNotification = await NotificationModel.create(payload)
        console.log(`Notification  log :  ${createNotification}}`);
    }


});

export const companyController = {
    createCompany
}
