/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-console */
import httpStatus from "http-status";
import moment from "moment";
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
import { TEventOrHoliday } from "../eventOrHoliday/eventOrHoliday.interface";
import { EventOrHolidayModel } from "../eventOrHoliday/eventOrHoliday.model";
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
        email: user?.email,
        image: user?.image,
        description: getCompanyDetails?.description,
        address: getCompanyDetails?.address,
        attachement: getCompanyDetails.attachement,
        cif: getCompanyDetails.cif,
        inspectors: { allInspector, pagination: inspectorPagination },
        branches: { allBranch, pagination: branchPagination },
        employees: allBranch.length === 0 ? { allEmployee, pagination: employeePagination } : null
    };

    return company;
};

const gobalCalanderDB = async (company_id: string, year: number, month: number) => {
    const currentMonth = month ? month - 1 : moment().month();
    const currentYear = year || moment().year();
    const dbMonth = month ? month - 1 : moment().month();

    const findEventOrHoliday: TEventOrHoliday[] | null = await EventOrHolidayModel.find({
        company_id: company_id,
        start_date: { $gte: new Date(currentYear, dbMonth, 1) },
        end_date: { $lt: new Date(currentYear, dbMonth + 1, 1) }
    });

    const user = await UserModel.findById(company_id).populate("company") as IUser | null;
    const company = user?.company as TCompany;
    const weekEnd = company?.weekEnd || ['Sunday', 'Saturday'];
    const calendar = [];

    const targetDate = moment().year(currentYear).month(currentMonth);
    const daysInMonth = targetDate.daysInMonth();

    for (let day = 1; day <= daysInMonth; day++) {

        const date = moment().year(currentYear).month(currentMonth).date(day);
        const dayName: any = date.format('dddd');
        let type = 'workday';
        let description = 'Work day';

        if (weekEnd.includes(dayName)) {
            type = 'weekend';
            description = 'Weekend';
        } else {
            const holiday = findEventOrHoliday?.find(event => {
                if (event.type === "holiday") {
                    const startDate = moment(event.start_date).startOf('day');
                    const endDate = moment(event.end_date).endOf('day');
                    return date.isBetween(startDate, endDate, null, '[]');
                }
                return false;
            });

            if (holiday) {
                type = 'holiday';
                description = holiday.description;
            } else {
                const event = findEventOrHoliday?.find(event => {
                    if (event.type === "event") {
                        const startDate = moment(event.start_date).startOf('day');
                        const endDate = moment(event.end_date).endOf('day');
                        return date.isBetween(startDate, endDate, null, '[]');
                    }
                    return false;
                });

                if (event) {
                    type = 'event';
                    description = event.description;
                }
            }
        }

        calendar.push({
            date: date.format('YYYY-MM-DD'),
            day: dayName,
            type: type,
            description: description
        });
    }

    return {
        eventOrHoliday: findEventOrHoliday,
        calendar,
    };
};




export const companyService = {
    createCompanyDB,
    singleCompany,
    companyListDB,
    companyDetailsDB,
    gobalCalanderDB
}

// const calnader = [
//     {
//         date: "2025-09-01",
//         day: "Monday",
//         type: "event"
//     }
// ] 