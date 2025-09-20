import express from "express";
import httpStatus from "http-status";
import AppError from "../../../errors/AppError";
import { authMiddleware } from "../../../middlewares/auth";
import { subscriptionBenefit, subscriptionBenefitCheck } from "../../../middlewares/subscrption.validation";
import { role } from "../../../utils/role";
import { eventOrHolidayController } from "./eventOrHoliday.controller";

const router = express.Router();
router.post("/create-holiday-or-event",
    authMiddleware(role.company_owner),
    (req, res, next) => {
        if (!req.body.type) {
            throw new AppError(httpStatus.BAD_REQUEST, "Type is required, should be either 'event' or 'holiday'.");
        }
        let creatingType;
        if (req.body.type === "event") {
            creatingType = subscriptionBenefit.creating_event;
        } else if (req.body.type === "holiday") {
            creatingType = subscriptionBenefit.creating_holiday;
        } else {
            return next(new AppError(httpStatus.BAD_REQUEST, "Type must be either 'event' or 'holiday'."));
        }
        subscriptionBenefitCheck(req, creatingType, next);
        next()
    },
    eventOrHolidayController.createEventOrHoliday
);

router.get("/all", authMiddleware(role.company_owner), eventOrHolidayController.allEventOrHoliday);
router.put("/update/:id", authMiddleware(role.company_owner), eventOrHolidayController.updateEventOrHoliday);

router.delete("/delete/:id", authMiddleware(role.company_owner), eventOrHolidayController.deleteEventOrHoliday);

export const EventOrHolidayRoutes = router;