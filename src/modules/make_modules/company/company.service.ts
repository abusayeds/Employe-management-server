/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-console */
import httpStatus from "http-status";
import moment from "moment";
import mongoose, { Types } from "mongoose";

import queryBuilder from "../../../builder/queryBuilder";
import AppError from "../../../errors/AppError";
import type { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { branchSearchField } from "../branch/branch.contant";
import BranchModel from "../branch/branch.model";
import type { TCollaborator } from "../collaborator/collaborator.interface";
import { EmployeeModel } from "../employee/employee.model";
import type { TEventOrHoliday } from "../eventOrHoliday/eventOrHoliday.interface";
import { EventOrHolidayModel } from "../eventOrHoliday/eventOrHoliday.model";
import { role } from "./../../../utils/role";
import { compamySearchField } from "./company-constant";
import type { TCompany } from "./company.inteface";
import { CompanyModel } from "./company.model";

const createCompanyDB = async (payload: TCompany, creator_id: string, creator_role: string) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const findCollaborator: IUser | null = await UserModel.findById(creator_id)
      .session(session)
      .populate("collaborator");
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
        [
          {
            ...payload,
            user_id: createdUser._id,
            commission_range: findCollaboratorData.commission_range,
            collaborator_id: creator_id,
          },
        ],
        { session },
      );
    } else if (creator_role === role.super_admin) {
      [createdCompany] = await CompanyModel.create(
        [{ ...payload, user_id: createdUser._id, admin_id: creator_id }],
        { session },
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
      { new: true, session },
    );
    await session.commitTransaction();
    await session.endSession();
    console.log(createdCompany);

    return createdCompany;
  } catch (error) {
    console.log(error);
    await session.abortTransaction();
    await session.endSession();
    throw new AppError(500, "Internal Server Error");
  }
};

const singleCompany = async (company_id: string) => {
  const company: TCompany | null = await CompanyModel.findById(company_id).populate("user_id");
  if (!company) {
    throw new AppError(httpStatus.BAD_REQUEST, " company not found ! ");
  }
  return company;
};

const companyListDB = async (user_id: string, userRole: string, query: Record<string, unknown>) => {
  const findQuery: any = {};
  console.log("user role :  ====>  ", userRole);
  if (role.collaborator === userRole) {
    findQuery.collaborator_id = user_id;
  }
  const allCompanyQuery = new queryBuilder(
    CompanyModel.find(findQuery).select("-isBranch -updatedAt -_id").populate("user_id"),
    query,
  )
    .search(compamySearchField)
    .fields()
    .filter()
    .sort();

  const { totalData } = await allCompanyQuery.paginate(CompanyModel.find(findQuery));
  const companyes: TCompany[] = await allCompanyQuery.modelQuery.exec();
  const currentPage = Number(query?.page) || 1;
  const limit = Number(query.limit) || 10;
  const pagination = allCompanyQuery.calculatePagination({
    totalData,
    currentPage,
    limit,
  });
  const companylist = companyes.map((company: TCompany) => {
    const user = company.user_id as IUser;
    return {
      _id: user?._id,
      email: user?.email,
      phone_number: user?.phone_number,
      name: company?.name,
      companyLogo: company?.companyLogo,
      attachement: company?.attachement,
      description: company?.description,
      presentative_name: company?.representative_name,
      commission_range: company?.commission_range,
      cif: company?.cif,
      address: company?.address,
      weekEnd: company?.weekEnd,
      collaborator_id: company?.collaborator_id,
      createdAt: user?.createdAt,
    };
  });
  return {
    pagination,
    companylist,
  };
};

const companyDetailsDB = async (company_id: string, query: Record<string, unknown>) => {
  console.log("log to check by api hit ===================================>>>>>>>>>>>>>>>>>>>>");

  function replaceIdWithUserId(data: any) {
    return data.map((res: any) => {
      res._id = res.user_id;
      return res;
    });
  }
  const user: IUser | null = await UserModel.findById(company_id).populate({
    path: "company",
    select: "-__v -user_id -updatedAt -createdAt ",
  });
  const getCompanyDetails = user?.company as TCompany;
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "user not found");
  }
  const currentPage = Number(query?.page) || 1;
  const limit = Number(query.limit) || 10;
  // Inspector Query
  const inspectorQuery = new queryBuilder(
    UserModel.find({ company_id: user?._id, role: role.inspector }),
    query,
  ).sort();
  const { totalData: inspectorTotalData } = await inspectorQuery.paginate(
    UserModel.find({ company_id: user?._id, role: role.inspector }),
  );
  const allInspector = await inspectorQuery.modelQuery.exec();
  const inspectorPagination = inspectorQuery.calculatePagination({
    totalData: inspectorTotalData,
    currentPage,
    limit,
  });

  // Branch Query
  const branchQuery = new queryBuilder(BranchModel.find({ company_id: user?._id }), query)
    .search(branchSearchField)
    .sort();
  const { totalData: branchAllData } = await branchQuery.paginate(
    BranchModel.find({ company_id: user?._id }),
  );

  const totalBranch = await BranchModel.countDocuments({ company_id: user?._id });
  const totalEmployee = await EmployeeModel.countDocuments({ company_id: user._id });
  // const totalInspectors = await UserModel.countDocuments({})

  const allBranch = replaceIdWithUserId(await branchQuery.modelQuery.exec());
  const branchPagination = branchQuery.calculatePagination({
    totalData: branchAllData,
    currentPage,
    limit,
  });

  // Employee Query
  let allEmployee;
  let employeePagination;
  if (branchAllData === 0) {
    const employeeQuery = new queryBuilder(
      EmployeeModel.find({ company_id: user?._id }),
      query,
    ).sort();
    const { totalData: employeeAllData } = await employeeQuery.paginate(
      EmployeeModel.find({ company_id: user?._id }),
    );
    allEmployee = replaceIdWithUserId(await employeeQuery.modelQuery.exec());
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
    companyLogo: getCompanyDetails.companyLogo,
    phone: user.phone_number,
    description: getCompanyDetails?.description,
    totalBranch,
    totalInspectors: inspectorTotalData,
    totalEmployee,
    address: getCompanyDetails?.address,
    attachement: getCompanyDetails.attachement,
    cif: getCompanyDetails.cif,
    inspectors: { allInspector, pagination: inspectorPagination },
    branches: { allBranch, pagination: branchPagination },
    employees: allBranch.length === 0 ? { allEmployee, pagination: employeePagination } : null,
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
    end_date: { $lt: new Date(currentYear, dbMonth + 1, 1) },
  });

  const user = (await UserModel.findById(company_id).populate("company")) as IUser | null;
  const company = user?.company as TCompany;
  const weekEnd = company?.weekEnd || ["Sunday", "Saturday"];
  const calendar = [];

  const targetDate = moment().year(currentYear).month(currentMonth);
  const daysInMonth = targetDate.daysInMonth();

  for (let day = 1; day <= daysInMonth; day++) {
    const date = moment().year(currentYear).month(currentMonth).date(day);
    const dayName: any = date.format("dddd");
    let type = "workday";
    let description = "Work day";

    if (weekEnd.includes(dayName)) {
      type = "weekend";
      description = "Weekend";
    } else {
      const holiday = findEventOrHoliday?.find((event) => {
        if (event.type === "holiday") {
          const startDate = moment(event.start_date).startOf("day");
          const endDate = moment(event.end_date).endOf("day");
          return date.isBetween(startDate, endDate, null, "[]");
        }
        return false;
      });

      if (holiday) {
        type = "holiday";
        description = holiday.description;
      } else {
        const event = findEventOrHoliday?.find((event) => {
          if (event.type === "event") {
            const startDate = moment(event.start_date).startOf("day");
            const endDate = moment(event.end_date).endOf("day");
            return date.isBetween(startDate, endDate, null, "[]");
          }
          return false;
        });

        if (event) {
          type = "event";
          description = event.description;
        }
      }
    }

    calendar.push({
      date: date.format("YYYY-MM-DD"),
      day: dayName,
      type: type,
      description: description,
    });
  }

  return {
    eventOrHoliday: findEventOrHoliday,
    calendar,
  };
};

const updateCheckInAvailability = async (companyId: string, isAvailable: boolean) => {
  if (!Types.ObjectId.isValid(companyId)) {
    throw new Error("Invalid company ID");
  }

  const company = await CompanyModel.findById(companyId);
  if (!company) {
    throw new Error("Company not found");
  }

  company.is_checkIn_available = isAvailable;
  await company.save();

  return {
    message: `Check-in availability updated to ${isAvailable}`,
    company,
  };
};

const updateQuoteManagement = async (companyId: string, isAvailable: boolean) => {
  if (!Types.ObjectId.isValid(companyId)) {
    throw new Error("Invalid company ID");
  }

  const company = await CompanyModel.findById(companyId);
  if (!company) {
    throw new Error("Company not found");
  }

  company.is_quote_available = isAvailable;
  await company.save();

  return {
    message: `Quote visiabality updated to ${isAvailable}`,
    company,
  };
};
// const companyOverview = async (company_id: string, year: number) => {
//   // To be implemented
//   const company = await CompanyModel.findById(company_id);
//   if (!company) {
//     console.log(company);
//     // throw new AppError(httpStatus.NOT_FOUND, "Company not found");
//   }
// };
// companyOverview("68b97053bfab6d802edd5e34", 2025).then((res) => console.log(res));
export const companyService = {
  createCompanyDB,
  singleCompany,
  companyListDB,
  companyDetailsDB,
  gobalCalanderDB,
  updateCheckInAvailability,
  updateQuoteManagement,
};

// const calnader = [
//     {
//         date: "2025-09-01",
//         day: "Monday",
//         type: "event"
//     }
// ]
