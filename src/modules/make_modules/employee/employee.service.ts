import { IUser } from './../../basic_modules/user/user.interface';
/* eslint-disable no-console */
import mongoose from "mongoose";
import queryBuilder from "../../../builder/queryBuilder";
import { UserModel } from "../../basic_modules/user/user.model";
import { TBranch } from '../branch/branch.interface';
import { TCompany } from "../company/company.inteface";
import { ConversationModel } from "../conversation/conversation.model";
import { employeeSearchField } from './employee.constant';
import { TEmployee } from "./employee.interface";
import { EmployeeModel } from "./employee.model";

const createEmployeeDB = async (payload: TCompany, creator_id: string) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const [createdUser] = await UserModel.create([payload], { session });
        const [createdEmployee] = await EmployeeModel.create(
            [{ ...payload, user_id: createdUser._id, }],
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
const myEmployeesDB = async (query: Record<string, unknown>, company_id: string) => {
    const employeeQuery = new queryBuilder(EmployeeModel.find({ company_id: company_id }).populate("user_id").populate({
        path: 'branch_id',
        select: 'branch',
        populate: {
            path: 'branch',
        }
    }).select('-password -isVerify'), query).search(employeeSearchField).sort()
    const { totalData } = await employeeQuery.paginate(EmployeeModel.find({ company_id: company_id }))
    const employees = await employeeQuery.modelQuery.exec() as TEmployee[]
    const currentPage = Number(query?.page) || 1;
    const limit = Number(query.limit) || 10;
    const pagination = employeeQuery.calculatePagination({
        totalData,
        currentPage,
        limit,
    });
    const emplyee = employees.map((emp: TEmployee) => {
        const user = emp?.user_id as IUser
        const userBranch = emp?.branch_id as IUser
        const branch = userBranch?.branch as TBranch
        return {
            _id: user?._id,
            name: emp?.name,
            email: user?.email,
            employeId: emp.employeeId,
            branck: branch?.name || "N/A",
            designation: emp?.designation,
            shift: emp?.work_shift?.shiftName
        }
    })
    return { pagination, employees: emplyee, };
}


export const employeeService = {
    createEmployeeDB,
    myEmployeesDB,
};
