/* eslint-disable no-console */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction } from "express";
import httpStatus from "http-status";
import AppError from "../errors/AppError";
import { TPurchasePlan } from '../modules/make_modules/purchasePlan/purchase-plan.interface';
import { PurchasePlanModel } from "../modules/make_modules/purchasePlan/purchase-plan.model";

export const subscriptionBenefit = {
    creating_company: "creating_company",
    creating_event: "creating_event",
    creating_holiday: "creating_holiday",
    creating_branch: "creating_branchs",
    creating_employee: "creating_employee"
} as const
export type TSubscriptionBenefit = keyof typeof subscriptionBenefit


export const subscriptionBenefitCheck = async (
    req: any,
    subscriptionBenefit: TSubscriptionBenefit,
    next: NextFunction
) => {
    const companySubscription: TPurchasePlan | null = await PurchasePlanModel.findOne({ company_id: req.user?._id });
    await palnExistOrValidCheck(companySubscription, next)
    console.log(companySubscription);
    console.log(subscriptionBenefit);
    // try {
    //     next()
    // } catch (err) {
    //     next(err);
    // }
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