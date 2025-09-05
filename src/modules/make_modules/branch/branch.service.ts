/* eslint-disable no-console */
import mongoose from "mongoose";
import { UserModel } from "../../basic_modules/user/user.model";
import { TBranch } from "./branch.interface";
import BranchModel from "./branch.model";
import { CompanyModel } from "../company/company.model";

const creteBranchDB = async (payload: TBranch, company: string) => {
    const user = await UserModel.findById(company)

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const [createdUser] = await UserModel.create([payload], { session });
        const [createdBranch] = await BranchModel.create(
            [
                {
                    ...payload,
                    user_id: createdUser._id,
                    company_id: company,
                },
            ],
            { session }
        )

        await UserModel.findByIdAndUpdate(
            createdUser._id,
            { $set: { branch: createdBranch._id } },
            { new: true, session }
        );
        await CompanyModel.findByIdAndUpdate(
            user.company,
            { $set: { isBranch: true } },
            { new: true, session }
        );
        await session.commitTransaction();
        return createdBranch;
    } catch (error) {
        console.log(error);
        await session.abortTransaction();
        throw error;
    }

}


export const branchService = {
    creteBranchDB,
};