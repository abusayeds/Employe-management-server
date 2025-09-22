/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import moment from "moment";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import { role } from "../../../utils/role";
import sendResponse from "../../../utils/sendResponse";
import { TNotification } from "../../basic_modules/notifications/notification.interface";
import { notifucationService } from "../../basic_modules/notifications/notification.service";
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
        await notifucationService.createNotificationDB(payload)
    }


});
const gobalCalander = catchAsync(async (req: any, res) => {
    const company_id = req.user._id;
    const { date } = req.query
    const parsedDate = moment(date);

    if (!parsedDate.isValid()) {
        throw new AppError(httpStatus.BAD_REQUEST, "Date should be in a valid date format");
    }
    const year = parsedDate.year();
    const month = parsedDate.month() + 1;
    const result = await companyService.gobalCalanderDB(company_id, year, month);
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Gobal calander get successfully.",
        data: result
    });
});

export const companyController = {
    createCompany,
    gobalCalander
}
