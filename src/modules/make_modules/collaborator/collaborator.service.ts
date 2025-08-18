/* eslint-disable no-console */
import httpStatus from "http-status";
import mongoose from "mongoose";
import AppError from "../../../errors/AppError";
import { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { CollaboratorModel } from "./collaborator.model";

// const createColaboratorDB = async (payload: IUser, adminId: string
// ) => {
//     const createdUser = await UserModel.create(payload);
//     if (createdUser) {
//         const createdCollaborator = await CollaboratorModel.create({
//             user_id: createdUser._id,
//             total_balance: 0,
//             total_withdraw_amount: 0,
//             created_by: adminId
//         })
//         if (createdCollaborator) {
//             await UserModel.findByIdAndUpdate(
//                 createdUser._id,
//                 { $set: { collaborator: createdCollaborator._id } },
//                 { new: true }
//             )
//         } else {
//             throw new AppError(httpStatus.BAD_REQUEST, "Failed to create Collaborator.");
//         }
//     } else {
//         throw new AppError(httpStatus.BAD_REQUEST, "Failed to create user.");
//     }
//     const result = await UserModel.findById(createdUser._id).select('-password -isVerify');
//     return result
// }

const createColaboratorDB = async (payload: IUser, adminId: string) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const [createdUser] = await UserModel.create([payload], { session });
        if (!createdUser) {
            throw new AppError(httpStatus.BAD_REQUEST, "Failed to create user.");
        }
        const [createdCollaborator] = await CollaboratorModel.create(
            [
                {
                    user_id: createdUser._id,
                    total_balance: 0,
                    total_withdraw_amount: 0,
                    created_by: adminId,
                },
            ],
            { session }
        );
        if (!createdCollaborator) {
            throw new AppError(httpStatus.BAD_REQUEST, "Failed to create Collaborator.");
        }
        await UserModel.findByIdAndUpdate(
            createdUser._id,
            { $set: { collaborator: createdCollaborator._id } },
            { new: true, session }
        );

        await session.commitTransaction();
        session.endSession();
        const result = await UserModel.findById(createdUser._id).select("-password -isVerify");
        return result;
    } catch (error) {
        console.log(error);
        await session.abortTransaction();
        session.endSession();
        throw error;
    }
};

export const CollaboratorService = {
    createColaboratorDB
}