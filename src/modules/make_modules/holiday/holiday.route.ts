import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { holidayController } from "./holiday.controller";
import { eventOrHolidayValidation } from "./holidays.utils";

const router = express.Router();
router.post("/create-holiday-or-event",
    authMiddleware(role.company_owner),
    (req, res, next) => eventOrHolidayValidation(req.body, next),
    holidayController.createHoliday);

router.get("/company-holidays", authMiddleware(role.company_owner), holidayController.companyAllHolidays);

export const HolidayRoutes = router;