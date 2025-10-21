import httpStatus from "http-status";
import type { Types } from "mongoose";
import mongoose from "mongoose";

import type { TPurchasePlan } from "./purchase-plan.interface";
import { PurchasePlanModel } from "./purchase-plan.model";
import AppError from "../../../errors/AppError";
import { role } from "../../../utils/role";
import type { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import type { TCompany } from "../company/company.inteface";
import { CompanyModel } from "../company/company.model";
import { EarningModel } from "../earning/earning.model";
import { addToWallet } from "../wallet/wallet.service";
import type { TWithdraw } from "../withdraw/withdraw.interface";
import { addWithdrawToDb } from "../withdraw/withdraw.service";

const purchasePlanDB = async (payload: TPurchasePlan) => {
  const session = await mongoose.startSession();
  console.log("sdsdgdfddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd");
  try {
    await session.withTransaction(async () => {
      const findUser: IUser | null = await UserModel.findById(payload.company_id)
        .populate("company")
        .session(session);

      if (!findUser) {
        throw new AppError(httpStatus.NOT_FOUND, "Company not found");
      }

      const company = findUser.company as TCompany;
      const findAdmin: IUser | null = await UserModel.findById(company.admin_id).session(session);
      const existingPlan = await PurchasePlanModel.findOne({
        company_id: payload.company_id,
      }).session(session);
      let createPlan;
      if (existingPlan) {
        createPlan = await PurchasePlanModel.findOneAndUpdate(
          { company_id: payload.company_id },
          { $set: payload },
          { new: true, session },
        );
      } else {
        createPlan = await PurchasePlanModel.create([payload], { session, ordered: true }).then(
          (result) => result[0],
        );
      }

      const getCompany = await CompanyModel.findOne({ user_id: payload.company_id });
      console.log("dfasdfgfdsgppppppppppppppppppppppppppppppppppppp", getCompany);
      const companyCommission = (payload.price * company.commission_range) / 100;
      const adminEarnings = payload.price - companyCommission;
      // Check if the admin exists and is a super_admin
      if (company.admin_id && findAdmin && findAdmin.role === role.super_admin) {
        await EarningModel.create(
          [
            {
              role: role.super_admin,
              purchasePlan_id: createPlan?._id,
              amount: payload.price,
              company_id: getCompany?._id, //payload.company_id,
              user_id: getCompany?.user_id,
              companyName: company.name,
              payment_status: "pending",
              transactionId: payload.transactionId,
            },
          ],
          { session, ordered: true },
        );
      } else {
        const earning = await EarningModel.create(
          [
            {
              role: role.super_admin,
              purchasePlan_id: createPlan?._id,
              amount: adminEarnings,
              company_id: getCompany?._id, //payload.company_id,
              user_id: getCompany?.user_id,

              companyName: company.name,
              payment_status: "pending",
              transactionId: payload.transactionId,
            },
            {
              role: role.collaborator,
              purchasePlan_id: createPlan?._id,
              amount: companyCommission,
              collaborator_id: company.collaborator_id,
              company_id: getCompany?._id, //payload.company_id,
              user_id: getCompany?.user_id,
              companyName: company.name,
              payment_status: "pending",
              transactionId: payload.transactionId,
            },
          ],
          { session, ordered: true },
        );

        console.log(company.collaborator_id);

        const walletPayload: { userId: Types.ObjectId; balance: number } = {
          userId: company.collaborator_id as Types.ObjectId,
          balance: companyCommission,
        };
        console.log("swttetcandy", earning);
        const withdrawPayload: TWithdraw = {
          collaborator_id: company.collaborator_id as Types.ObjectId,
          earning_id: earning[1]._id as unknown as Types.ObjectId,
          company_id: payload.company_id,
          amount: companyCommission,
          method: "paypal",
          accountInfo: "123456",
          status: "pending",
          transactionId: "123456",
        };

        await addToWallet(walletPayload);

        await addWithdrawToDb(withdrawPayload);
      }
    });
  } catch (error) {
    console.error("Transaction failed:", error);
    throw error;
  } finally {
    await session.endSession();
  }
};

export const purchasePlanService = {
  purchasePlanDB,
};
