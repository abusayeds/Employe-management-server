/* eslint-disable no-console */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction } from "express";
import httpStatus from "http-status";
import AppError from "../errors/AppError";
import { IUser } from "../modules/basic_modules/user/user.interface";
import { UserModel } from "../modules/basic_modules/user/user.model";
import { TBranch } from "../modules/make_modules/branch/branch.interface";
import { TPurchasePlan } from '../modules/make_modules/purchasePlan/purchase-plan.interface';
import { PurchasePlanModel } from "../modules/make_modules/purchasePlan/purchase-plan.model";
import { role } from "../utils/role";

export const subscriptionBenefit = {
    creating_event: "creating_event",
    creating_holiday: "creating_holiday",
    creating_branch: "creating_branch",
    creating_employee: "creating_employee"
} as const
export type TSubscriptionBenefit = keyof typeof subscriptionBenefit


export const subscriptionBenefitCheck = async (
    req: any,
    creatingType: TSubscriptionBenefit,
    next: NextFunction
) => {
    let comapany_id
    if (req.user.role === role.branch) {
        const user: IUser = await UserModel.findById(req.user?._id).populate("branch")
        const findBranch = user.branch as TBranch
        comapany_id = findBranch.company_id
    } else {
        comapany_id = req.user._id
    }

    const companySubscription: TPurchasePlan | null = await PurchasePlanModel.findOne({ company_id: comapany_id });
    await palnExistOrValidCheck(companySubscription, next)
    console.log(companySubscription);
    console.log(creatingType);
    try {
        if (creatingType === subscriptionBenefit.creating_branch) {
            if (companySubscription && !companySubscription.isBranchAvailable) {
                throw new AppError(httpStatus.FORBIDDEN, "Branch creation is not available in your current subscription plan. Please upgrade your subscription.");
            }
        }
        if (creatingType === subscriptionBenefit.creating_employee) {
            if (companySubscription && companySubscription?.employee_limit <= 1) {
                throw new AppError(httpStatus.FORBIDDEN, "You have reached the maximum employee limit. Please upgrade your subscription.");
            }
        }
        if (
            (creatingType === subscriptionBenefit.creating_event || creatingType === subscriptionBenefit.creating_holiday) &&
            !companySubscription?.isCalendarAvailable
        ) {
            const typeName = creatingType === subscriptionBenefit.creating_event ? "event" : "holiday";
            throw new AppError(
                httpStatus.NOT_ACCEPTABLE,
                `Your current subscription plan does not allow creating a ${typeName}. Please upgrade your plan to access this feature.`
            );
        }
    } catch (err) {
        next(err);
    }
};


const palnExistOrValidCheck = async (companySubscription: TPurchasePlan | null, next: NextFunction) => {
    try {
        if (companySubscription && companySubscription.expiredDate) {
            const currentDate = new Date();
            const expirationDate = new Date(companySubscription.expiredDate);
            if (currentDate > expirationDate) {
                throw new AppError(httpStatus.FORBIDDEN, "Your subscription has expired. Please renew it.");
            } else {
                console.log("Subscription is still valid.");
            }
        } else {
            throw new AppError(httpStatus.NOT_FOUND, "No subscription found. Please purchase a subscription plan.");
        }
        next();
    } catch (err) {
        next(err);
    }
}