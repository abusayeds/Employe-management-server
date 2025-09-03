/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction } from "express"
import httpStatus from "http-status"
import AppError from "../../../errors/AppError"

export const eventOrHolidayValidation = (payload: any, next: NextFunction) => {
    const start_date = payload.start_date
    const end_date = payload.end_date

    if (new Date(start_date) > new Date(end_date)) {
        throw new AppError(httpStatus.BAD_REQUEST, "Start date cannot be after end date.");
    }

    next()
}