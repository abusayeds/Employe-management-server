/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import AppError from "../../../errors/AppError";
import catchAsync from "../../../utils/catchAsync";
import { role } from "../../../utils/role";
import sendResponse from "../../../utils/sendResponse";
import { checkEmailExists, checkEmailFormat } from "../../../utils/utils";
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

export const CollaboratorController = {
    createColaborator,
};