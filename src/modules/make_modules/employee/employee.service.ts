/* eslint-disable no-console */
import mongoose from "mongoose";
import { UserModel } from "../../basic_modules/user/user.model";
import { TCompany } from "../company/company.inteface";
import { ConversationModel } from "../conversation/conversation.model";
import { EmployeeModel } from "./employee.model";

const createEmployeeDB = async (payload: TCompany, creator_id: string) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const findCompany = await UserModel.findById(creator_id).session(session);
        if (!findCompany) {
            throw new Error("Company not found");
        }

        const [createdUser] = await UserModel.create([payload], { session });

        const [createdEmployee] = await EmployeeModel.create(
            [{ ...payload, user_id: createdUser._id, company_id: creator_id }],
            { session }
        );

        await UserModel.findByIdAndUpdate(
            createdUser._id,
            { $set: { employee: createdEmployee._id } },
            { new: true, session }
        );
        await ConversationModel.create(
            [{
                participants: [{
                    user_id: createdUser._id,
                    company_id: creator_id
                }],
                user_id: createdUser._id,
                company_id: creator_id
            }],
            { session }
        )

        await session.commitTransaction();
        session.endSession();
        return createdEmployee;
    } catch (error) {
        console.log(error);
        await session.abortTransaction();
        session.endSession();
        throw error
    }
};

export const employeeService = {
    createEmployeeDB,
};
