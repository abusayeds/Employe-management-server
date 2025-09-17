/* eslint-disable no-console */
import httpStatus from "http-status";
import mongoose from "mongoose";
import queryBuilder from "../../../builder/queryBuilder";
import AppError from "../../../errors/AppError";
import { role } from "../../../utils/role";
import { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { branchSearchField } from "../branch/branch.contant";
import BranchModel from "../branch/branch.model";
import { TCollaborator } from "../collaborator/collaborator.interface";
import { EmployeeModel } from "../employee/employee.model";
import { compamySearchField } from "./company-constant";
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
        const findCollaborator: IUser | null = await UserModel.findById(creator_id).session(session).populate("collaborator");
        const findCollaboratorData = findCollaborator?.collaborator as TCollaborator;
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
                [{ ...payload, user_id: createdUser._id, commission_range: findCollaboratorData.commission_range, collaborator_id: creator_id }],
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
        console.log(createdCompany);

        return createdCompany;
    } catch (error) {
        console.log(error);
        await session.abortTransaction();
        session.endSession();
        throw error;
    }
};

const singleCompany = async (company_id: string) => {
    const company: TCompany | null = await CompanyModel.findById(company_id).populate("user_id")
    if (!company) {
        throw new AppError(httpStatus.BAD_REQUEST, " company not found ! ")
    }
    return company

}

const companyListDB = async (query: Record<string, unknown>) => {
    const allCompanyQuery = new queryBuilder(
        CompanyModel.find().select("-isBranch -attachement -updatedAt -createdAt").populate({ path: "user_id", select: "email" }), query
    ).search(compamySearchField).fields().filter().sort()
    const { totalData } = await allCompanyQuery.paginate(CompanyModel.find())
    const companyList = await allCompanyQuery.modelQuery.exec()
    const currentPage = Number(query?.page) || 1;
    const limit = Number(query.limit) || 10;
    const pagination = allCompanyQuery.calculatePagination({
        totalData,
        currentPage,
        limit,
    });
    return {
        pagination,
        companyList
    }
}

const companyDetailsDB = async (company_id: string, query: Record<string, unknown>) => {
    const getCompanyDetails: TCompany | null = await singleCompany(company_id);
    const user = getCompanyDetails.user_id as IUser;
    const currentPage = Number(query?.page) || 1;
    const limit = Number(query.limit) || 10;
    // Inspector Query
    const inspectorQuery = new queryBuilder(UserModel.find({ company_id: getCompanyDetails.user_id }), query).sort();
    const { totalData: inspectorTotalData } = await inspectorQuery.paginate(UserModel.find({ company_id: getCompanyDetails.user_id }));
    const allInspector = await inspectorQuery.modelQuery.exec();
    const inspectorPagination = inspectorQuery.calculatePagination({
        totalData: inspectorTotalData,
        currentPage,
        limit,
    });

    // Branch Query
    const branchQuery = new queryBuilder(BranchModel.find({ company_id: getCompanyDetails.user_id }), query).search(branchSearchField).sort();
    const { totalData: branchAllData } = await branchQuery.paginate(BranchModel.find({ company_id: getCompanyDetails.user_id }));
    const allBranch = await branchQuery.modelQuery.exec();
    const branchPagination = branchQuery.calculatePagination({
        totalData: branchAllData,
        currentPage,
        limit,
    });

    // Employee Query
    let allEmployee;
    let employeePagination;
    if (branchAllData === 0) {
        const employeeQuery = new queryBuilder(EmployeeModel.find({ company_id: getCompanyDetails.user_id }), query).sort();
        const { totalData: employeeAllData } = await employeeQuery.paginate(EmployeeModel.find({ company_id: getCompanyDetails.user_id }));
        allEmployee = await employeeQuery.modelQuery.exec();
        employeePagination = employeeQuery.calculatePagination({
            totalData: employeeAllData,
            currentPage,
            limit,
        });
    }


    // Company Details
    const company = {
        name: getCompanyDetails?.name,
        email: user.email,
        image: user.image,
        description: getCompanyDetails.description,
        address: getCompanyDetails.address,
        attachement: getCompanyDetails.attachement,
        cif: getCompanyDetails.cif,
        inspectors: { allInspector, pagination: inspectorPagination },
        branches: { allBranch, pagination: branchPagination },
        employees: allBranch.length === 0 ? { allEmployee, pagination: employeePagination } : null
    };

    return company;
};

export const companyService = {
    createCompanyDB,
    singleCompany,
    companyListDB,
    companyDetailsDB
}