/* eslint-disable no-console */
import httpStatus from "http-status";
import mongoose from "mongoose";
import AppError from "../../../errors/AppError";
import { role } from "../../../utils/role";
import { UserModel } from "../../basic_modules/user/user.model";
import { TCompany } from "./company.inteface";
import { CompanyModel } from "./company.model";


const createCompanyDB = async (
    payload: TCompany,
    creator_id: string,
    creator_role: string
) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const findCollaborator = await UserModel.findById(creator_id).session(session);

        if (!findCollaborator) {
            throw new Error("Collaborator not found");
        }


        const [createdUser] = await UserModel.create([payload], { session });
        if (!createdUser) {
            throw new AppError(httpStatus.BAD_REQUEST, "Failed to create user.");
        }
        let createdCompany;
        if (creator_role === role.collaborator) {
            [createdCompany] = await CompanyModel.create(
                [{ ...payload, user_id: createdUser._id, collaborator_id: creator_id }],
                { session }
            );
        } else if (creator_role === role.super_admin) {
            [createdCompany] = await CompanyModel.create(
                [{ ...payload, user_id: createdUser._id, admin_id: creator_id }],
                { session }
            );
        } else {
            throw new AppError(httpStatus.BAD_REQUEST, "Invalid creator role.");
        }

        if (!createdCompany) {
            throw new AppError(httpStatus.BAD_REQUEST, "Failed to create company.");
        }
        await UserModel.findByIdAndUpdate(
            createdUser._id,
            { $set: { company: createdCompany._id } },
            { new: true, session }
        );
        await session.commitTransaction();
        session.endSession();

        return createdCompany;
    } catch (error) {
        console.log(error);
        await session.abortTransaction();
        session.endSession();
        throw error;
    }
};

export default createCompanyDB;

export const companyService = {
    createCompanyDB
}