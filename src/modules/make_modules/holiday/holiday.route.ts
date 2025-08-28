import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { holidayController } from "./holiday.controller";

const router = express.Router();
router.post("/create-holiday", authMiddleware(role.company_owner), holidayController.createHoliday);

export const HolidayRoutes = router;