/* eslint-disable @typescript-eslint/no-explicit-any */
import { earningSearchField } from "./earning.constant";
import { EarningModel } from "./earning.model";
import queryBuilder from "../../../builder/queryBuilder";
import { role } from "../../../utils/role";
import { UserModel } from "../../basic_modules/user/user.model";
import { CompanyModel } from "../company/company.model";
import { PurchasePlanModel } from "../purchasePlan/purchase-plan.model";

const getEarningHistoryDB = async (
  id: string,
  creator_role: string,
  query: Record<string, unknown>,
) => {
  const currentPage = Number(query?.page) || 1;
  const limit = Number(query.limit) || 10;

  if (creator_role === role.super_admin) {
    const earningQuery = new queryBuilder(EarningModel.find({ role: creator_role }).populate([
      { path: "company_id", populate: { path: "user_id", select: "email" } },
      "collaborator_id",
      "purchasePlan_id"
    ]), query)
      .search(earningSearchField)
      .sort() as any;

    const { totalData } = await earningQuery.paginate(EarningModel.find({ role: creator_role }));
    const allEarning = await earningQuery.modelQuery.exec();
    const pagination = earningQuery.calculatePagination({
      totalData,
      currentPage,
      limit,
    });
    const totalAmount = allEarning.reduce((acc: any, earning: any) => acc + earning.amount, 0);
    const data = {
      totalAmount,
      income: 0,
      balance: 0,
      withdrawable_amount: 0,
      allEarning,
    };
    return {
      data,
      pagination,
    };
  } else {
    const earningQuery = new queryBuilder(EarningModel.find({ collaborator_id: id }), query)
      .search(earningSearchField)
      .sort();
    const { totalData } = await earningQuery.paginate(EarningModel.find({ collaborator_id: id }));
    const allEarning = await earningQuery.modelQuery.exec();
    const pagination = earningQuery.calculatePagination({
      totalData,
      currentPage,
      limit,
    });
    return {
      allEarning,
      pagination,
    };
  }
};
export const getCollaboratorEarningHistoryDB = async (
  id: string,
  creator_role: string,
  query: Record<string, unknown>,
) => {
  try {
    const currentPage = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;

    void UserModel;
    void CompanyModel;
    void PurchasePlanModel;

    let earningQuery;
    let totalData;
    let allEarning;
    let pagination;

    // If the creator is a collaborator
    if (creator_role === role.collaborator) {
      earningQuery = new queryBuilder(EarningModel.find({ role: creator_role, collaborator_id: id }), query)
        .search(earningSearchField)
        .populate([
          {
            path: "user_id",
            model: "User",
            // populate: {
            //   path: "user_id",
            //   model: "User",
            // },
          },
          { path: "collaborator_id", model: "Collaborator" },
          { path: "purchasePlan_id", model: "PurchasePlan" },
          { path: "company_id", model: "Company" },
        ])
        .sort() as any;
      console.log(earningQuery);
      const result = await earningQuery.paginate(EarningModel.find({ role: creator_role, collaborator_id: id }));
      totalData = result.totalData;

      allEarning = await earningQuery.modelQuery.exec();


      pagination = earningQuery.calculatePagination({
        totalData,
        currentPage,
        limit,
      });

      const totalAmount = allEarning.reduce(
        (acc: number, earning: any) => acc + (earning.amount || 0),
        0,
      );

      const data = {
        totalAmount,
        income: 0,
        balance: 0,
        withdrawable_amount: 0,
        allEarning,
      };

      return { data, pagination };
    }

    // Otherwise, fetch earnings for specific collaborator
    earningQuery = new queryBuilder(EarningModel.find({ collaborator_id: id }), query)
      .search(earningSearchField)
      .sort();

    const result = await earningQuery.paginate(EarningModel.find({ collaborator_id: id }));
    totalData = result.totalData;

    allEarning = await earningQuery.modelQuery.exec();

    pagination = earningQuery.calculatePagination({
      totalData,
      currentPage,
      limit,
    });

    return { allEarning, pagination };
  } catch (error: any) {
    throw new Error(`Error fetching collaborator earning history: ${error.message}`);
  }
};

export const earningService = {
  getEarningHistoryDB,
  getCollaboratorEarningHistoryDB,
};
