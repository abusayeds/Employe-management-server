/* eslint-disable @typescript-eslint/no-explicit-any */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
/* eslint-disable no-console */
import httpStatus from "http-status";
import mongoose, { Types } from "mongoose";
import queryBuilder from "../../../builder/queryBuilder";
import AppError from "../../../errors/AppError";
import { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { TCompany } from "../company/company.inteface";
import { CompanyModel } from "../company/company.model";
import { EmployeeModel } from "../employee/employee.model";
import { branchSearchField } from "./branch.contant";
import { TBranch } from "./branch.interface";
import BranchModel from "./branch.model";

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
const singleBranch = async (branch_id: string) => {
    const branch: TBranch | null = await BranchModel.findById(branch_id).populate("user_id").populate({
        path: "company_id",
        populate: { path: "company", }
    });
    if (!branch) {
        throw new AppError(httpStatus.BAD_REQUEST, " branch not found ! ")
    }
    return branch

}
const branchDetailsDB = async (branch_id: string, query: Record<string, unknown>) => {
    const getBranchDetails: TBranch | any = await singleBranch(branch_id);
    const user = getBranchDetails.user_id as IUser;
    const company = getBranchDetails.company_id.company as TCompany
    const currentPage = Number(query?.page) || 1;
    const limit = Number(query.limit) || 10
    // Employee Query
    const employeeQuery = new queryBuilder(EmployeeModel.find({ branch_id: user._id }), query).sort();
    const { totalData: employeeAllData } = await employeeQuery.paginate(EmployeeModel.find({ branch_id: user._id }));
    const allEmployee = await employeeQuery.modelQuery.exec();
    const employeePagination = employeeQuery.calculatePagination({
        totalData: employeeAllData,
        currentPage,
        limit,
    });
    console.log(getBranchDetails);

    return {
        name: getBranchDetails?.name,
        email: user.email,
        image: user.image,
        cif: getBranchDetails.cif,
        phone: user.phone_number || "N/A",
        address: getBranchDetails.address,
        totalemployee: employeeAllData,
        company: {
            name: company.name
        },
        employees: { allEmployee, pagination: employeePagination }
    }
}

const myBranchesDB = async (query: Record<string, unknown>, company_id: string) => {

    const branchQuery = new queryBuilder(BranchModel.find({ company_id: company_id }).populate("user_id").select('-password -isVerify'), query).search(branchSearchField).sort()
    const { totalData } = await branchQuery.paginate(BranchModel.find({ company_id: company_id }))
    const branches = await branchQuery.modelQuery.exec() as TBranch[]
    const currentPage = Number(query?.page) || 1;
    const limit = Number(query.limit) || 10;
    const pagination = branchQuery.calculatePagination({
        totalData,
        currentPage,
        limit,
    });
    const branch = branches.map((bran: TBranch) => {
        const user = bran?.user_id as IUser
        return {
            _id: user?._id,
            name: bran.name,
            email: user.email,
            manager: bran.manager || "N/A",
            address: bran?.address,
            cif: bran?.cif,

        }
    })
    return { pagination, branches: branch, };
}
const updateBranchDB = async (payload: TBranch, user_id: string, branch_id: Types.ObjectId) => {



    const user: IUser | null = await UserModel.findByIdAndUpdate(user_id, { ...payload }, { new: true });
    const branch: TBranch | null = await BranchModel.findByIdAndUpdate(branch_id, { ...payload }, { new: true });
    return {
        _id: user?._id,
        name: branch?.name,
        email: user?.email,
        manager: branch?.manager,
        phone_number: user?.phone_number,
    };
};

// Company Details
// const company = {
//     name: getCompanyDetails?.name,
//     email: user.email,
//     image: user.image,
//     description: getCompanyDetails.description,
//     address: getCompanyDetails.address,
//     attachement: getCompanyDetails.attachement,
//     cif: getCompanyDetails.cif,
//     inspectors: { data: allInspector, pagination: inspectorPagination },
//     branches: { data: allBranch, pagination: branchPagination },
//     employees: allBranch.length === 0 ? { data: allEmployee, pagination: employeePagination } : null
// };



export const branchService = {
    creteBranchDB,
    singleBranch,
    branchDetailsDB,
    myBranchesDB,
    updateBranchDB
};

