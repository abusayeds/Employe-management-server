/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import { Types } from "mongoose";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import { role } from "../../../utils/role";
import sendResponse from "../../../utils/sendResponse";
import { checkEmailExists, checkEmailFormat, checkUserExists } from "../../../utils/utils";
import { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { TCollaborator } from "./collaborator.interface";
import { CollaboratorModel } from "./collaborator.model";
import { CollaboratorService } from "./collaborator.service";


const createColaborator = catchAsync(async (req: any, res) => {
    const adminId = req.user._id;
    const { email } = req.body;
    if (!email) {
        throw new AppError(httpStatus.BAD_REQUEST,
            "email is required.",
        );
    }
    await checkEmailFormat(email)
    await checkEmailExists(email);
    req.body.role = role.collaborator
    req.body.is_email_verified = true
    const result = await CollaboratorService.createColaboratorDB(req.body, adminId)
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Collaborator created successfully.",
        data: result
    });
});
const updateColaborator = catchAsync(async (req: any, res) => {
    const { userId } = req.params
    const user = await checkUserExists(userId) as IUser
    const result = await CollaboratorService.updateColaboratorDB(req.body, userId, user.collaborator as Types.ObjectId)
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Collaborator update successfully.",
        data: result
    });
});
const deleteColaborator = catchAsync(async (req: any, res) => {
    const { userId } = req.params
    const userExists = await checkUserExists(userId) as IUser
    const user: IUser | null = await UserModel.findByIdAndUpdate(userExists._id, { isDeleted: true }, { new: true });
    const collaborator: TCollaborator | null = await CollaboratorModel.findByIdAndUpdate(userExists.collaborator, { isDeleted: true }, { new: true });
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Collaborator deleted successfully.",
        data: {
            isDeleted: user?.isDeleted && collaborator?.isDeleted ? true : false
        }
    });
});

export const CollaboratorController = {
    createColaborator,
    updateColaborator,
    deleteColaborator
};