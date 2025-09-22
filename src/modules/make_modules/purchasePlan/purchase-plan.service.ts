import httpStatus from "http-status";
import mongoose from "mongoose";
import AppError from "../../../errors/AppError";
import { role } from "../../../utils/role";
import { IUser } from "../../basic_modules/user/user.interface";
import { UserModel } from "../../basic_modules/user/user.model";
import { EarningModel } from "../earning/earning.model";
import { TCompany } from "../company/company.inteface";
import { TPurchasePlan } from "./purchase-plan.interface";
import { PurchasePlanModel } from "./purchase-plan.model";

const purchasePlanDB = async (payload: TPurchasePlan) => {
    const session = await mongoose.startSession();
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
            const existingPlan = await PurchasePlanModel.findOne({ company_id: payload.company_id }).session(session);
            let createPlan;
            if (existingPlan) {
                createPlan = await PurchasePlanModel.findOneAndUpdate(
                    { company_id: payload.company_id },
                    { $set: payload },
                    { new: true, session }
                );
            } else {
                createPlan = await PurchasePlanModel.create([payload], { session, ordered: true }).then(result => result[0]);
            }

            // Check if the admin exists and is a super_admin
            if (company.admin_id && findAdmin && findAdmin.role === role.super_admin) {
                await EarningModel.create([{
                    role: role.super_admin,
                    purchasePlan_id: createPlan?._id,
                    amount: payload.price,
                    company_id: payload.company_id,
                    companyName: company.name
                }], { session, ordered: true });
            } else {
                const companyCommission = (payload.price * company.commission_range) / 100;
                const adminEarnings = payload.price - companyCommission;

                await EarningModel.create([
                    {
                        role: role.super_admin,
                        purchasePlan_id: createPlan?._id,
                        amount: adminEarnings,
                        company_id: payload.company_id,
                        companyName: company.name
                    },
                    {
                        role: role.collaborator,
                        purchasePlan_id: createPlan?._id,
                        amount: companyCommission,
                        collaborator_id: company.collaborator_id,
                        company_id: payload.company_id,
                        companyName: company.name
                    }
                ], { session, ordered: true });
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
    purchasePlanDB
}