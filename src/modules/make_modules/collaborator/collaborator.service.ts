
import httpStatus from "http-status";
import type { Types } from "mongoose";
import mongoose from "mongoose";

import type { TCollaborator } from "./collaborator.interface";
import { CollaboratorModel } from "./collaborator.model";
import queryBuilder from "../../../builder/queryBuilder";
import AppError from "../../../errors/AppError";
import { role } from "../../../utils/role";
import type { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { CompanyModel } from "../company/company.model";
import { EarningModel } from "../earning/earning.model";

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
      { session },
    );
    if (!createdCollaborator) {
      throw new AppError(httpStatus.BAD_REQUEST, "Failed to create Collaborator.");
    }
    await UserModel.findByIdAndUpdate(
      createdUser._id,
      { $set: { collaborator: createdCollaborator._id } },
      { new: true, session },
    );

    await session.commitTransaction();
    await session.endSession();
    const result = await UserModel.findById(createdUser._id).select("-password -isVerify");
    return result;
  } catch (error) {
    console.log(error);
    await session.abortTransaction();
    await session.endSession();
    throw error;
  }
};
const updateColaboratorDB = async (
  payload: TCollaborator,
  user_id: string,
  collaborator_id: Types.ObjectId,
) => {
  const user: IUser | null = await UserModel.findByIdAndUpdate(
    user_id,
    { ...payload },
    { new: true },
  );
  const collaborator: TCollaborator | null = await CollaboratorModel.findByIdAndUpdate(
    collaborator_id,
    { ...payload },
    { new: true },
  );
  return {
    _id: user?._id,
    name: collaborator?.name,
    email: user?.email,
    phone_number: user?.phone_number,
    commission_range: collaborator?.commission_range,
  };
};

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const getMonthlyEarningsByCollaborator = async ({
  collaborator_id,
  year,
}: {
  collaborator_id: string;
  year: number;
}) => {
  const startOfYear = new Date(`${year}-01-01T00:00:00Z`);
  const endOfYear = new Date(`${year + 1}-01-01T00:00:00Z`);

  const earnings = await EarningModel.aggregate([
    {
      $match: {
        collaborator_id: new mongoose.Types.ObjectId(collaborator_id),
        createdAt: { $gte: startOfYear, $lt: endOfYear },
      },
    },
    {
      $group: {
        _id: { month: { $month: "$createdAt" } },
        totalEarning: { $sum: "$amount" },
      },
    },
    {
      $project: {
        _id: 0,
        month: "$_id.month",
        totalEarning: 1,
      },
    },
  ]);

  // Create a map of month => earnings
  const earningsMap = new Map<number, number>();
  for (const entry of earnings) {
    earningsMap.set(entry.month, entry.totalEarning);
  }

  // Build final result with all 12 months
  const finalResult = Array.from({ length: 12 }, (_, i) => {
    const monthIndex = i + 1; // MongoDB months are 1-indexed
    return {
      month: MONTH_NAMES[i],
      totalEarning: earningsMap.get(monthIndex) || 0,
    };
  });

  return finalResult;
};
const getCollaboratorSummary = async ({
  collaborator_id,
  year,
}: {
  collaborator_id: string;
  year: number;
}) => {
  const registered_company = await CompanyModel.countDocuments({ collaborator_id });

  const result = await CompanyModel.aggregate([
    {
      $match: {
        collaborator_id: new mongoose.Types.ObjectId(collaborator_id),
      },
    },
    {
      $lookup: {
        from: "purchaseplans", // 👈 must match MongoDB collection name
        localField: "_id",
        foreignField: "company_id",
        as: "subscriptions",
      },
    },
    {
      $unwind: {
        path: "$subscriptions",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        company_name: "$name",
        subscription_name: "$subscriptions.name",
        price: "$subscriptions.price",
        expiredDate: "$subscriptions.expiredDate",
        isActive: {
          $gte: ["$subscriptions.expiredDate", new Date()],
        },
      },
    },
  ]);

  const collaboration_information = await CollaboratorModel.findOne({ user_id: collaborator_id });

  const monthlyEarnings = await getMonthlyEarningsByCollaborator({ collaborator_id, year });

  // Convert to the same month-name-based format
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const incomeRatio = monthNames.reduce((acc: Record<string, number>, month: string) => {
    acc[month] = 0;
    return acc;
  }, {});
  /* eslint-disable @typescript-eslint/no-explicit-any */
  monthlyEarnings.forEach((item: any) => {
    const monthName = monthNames[item.month - 1];
    incomeRatio[monthName] = item.totalEarning;
  });

  return {
    data: {
      totalEarnings: monthlyEarnings.reduce((acc, curr) => acc + curr.totalEarning, 0),
      registered_company,
      active_subscription: result.length,
      collaboration_information,
      earnings: incomeRatio, // 👈 same format as superAdminDashboardDB
    },
    message: "Collaborator summary retrieved successfully!",
  };
};

// const getCollaboratorWalletTransection = async ({collaborator_id}:{collaborator_id:string}){

// }

// getCollaboratorWalletTransection().then(res=>console.log(res))
const allCollaboratorsDB = async (query: Record<string, unknown>) => {
  const collaboratorQuery = new queryBuilder(
    UserModel.find({ isDeleted: false, role: role.collaborator }).populate("collaborator"),
    query,
  );
  const { totalData } = await collaboratorQuery.paginate(
    UserModel.find({ isDeleted: false, role: role.collaborator }),
  );
  const allCollaborators: IUser[] = await collaboratorQuery.modelQuery.exec();
  // console.log(allCollaborators);
  const collaborators = await Promise.all(
    allCollaborators.map(async (colla: IUser) => {
      // console.log(colla);
      const registeredCompany = await CompanyModel.countDocuments({
        collaborator_id: colla._id,
        isDeleted: false,
      }).populate("collaborator_id");

      console.log(colla);
      const collaboratorData = colla.collaborator as TCollaborator;
      return {
        _id: colla._id,
        name: collaboratorData?.name || "",
        email: colla.email,
        registeredCompany,
        commission_range: collaboratorData.commission_range,
        phone: colla.phone_number || "N/A",
        total_balance: collaboratorData.total_balance || 0,
      };
    }),
  );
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
    pagination: collaboratorPagination,
  };
};

export const CollaboratorService = {
  createColaboratorDB,
  allCollaboratorsDB,
  updateColaboratorDB,
  getCollaboratorSummary,
};
