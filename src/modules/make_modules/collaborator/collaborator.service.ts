/* eslint-disable no-console */
import httpStatus from "http-status";
import mongoose, { Types } from "mongoose";
import queryBuilder from "../../../builder/queryBuilder";
import AppError from "../../../errors/AppError";
import { role } from "../../../utils/role";
import { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { CompanyModel } from "../company/company.model";
import { TCollaborator } from "./collaborator.interface";
import { CollaboratorModel } from "./collaborator.model";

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
                    ...payload,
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
const updateColaboratorDB = async (payload: TCollaborator, user_id: string, collaborator_id: Types.ObjectId) => {
    const user: IUser | null = await UserModel.findByIdAndUpdate(user_id, { ...payload }, { new: true });
    const collaborator: TCollaborator | null = await CollaboratorModel.findByIdAndUpdate(collaborator_id, { ...payload }, { new: true });
    return {
        _id: user?._id,
        name: collaborator?.name,
        email: user?.email,
        phone_number: user?.phone_number,
        commission_range: collaborator?.commission_range
    };
};

const allCollaboratorsDB = async (query: Record<string, unknown>) => {
    const collaboratorQuery = new queryBuilder(UserModel.find({ isDeleted: false, role: role.collaborator }).populate("collaborator"), query)
    const { totalData } = await collaboratorQuery.paginate(UserModel.find({ isDeleted: false, role: role.collaborator }))
    const allCollaborators: IUser[] = await collaboratorQuery.modelQuery.exec();

    const collaborators = await Promise.all(allCollaborators.map(async (colla: IUser) => {
        // console.log(colla);
        const registeredCompany = await CompanyModel.countDocuments({ collaborator_id: colla._id, isDeleted: false }).populate("collaborator_id");


        const collaboratorData = colla.collaborator as TCollaborator
        return {
            _id: colla._id,
            name: collaboratorData.name,
            email: colla.email,
            registeredCompany,
            phone: colla.phone_number || "N/A",
            total_balance: collaboratorData.total_balance || 0,
        };
    }));
    const currentPage = Number(query?.page) || 1;
    const limit = Number(query.limit) || 10;
    const collaboratorPagination = collaboratorQuery.calculatePagination({
        totalData,
        currentPage,
        limit,
    });
    return {
        totalColaborator: totalData,
        // totalCommission: allCollaborators.reduce((acc, curr) => acc + (curr.collaborator?.total_earned_commission || 0), 0),
        totalCommission: 0,
        allCollaborators: collaborators,
        pagination: collaboratorPagination
    };
}


export const CollaboratorService = {
    createColaboratorDB,
    allCollaboratorsDB,
    updateColaboratorDB
}