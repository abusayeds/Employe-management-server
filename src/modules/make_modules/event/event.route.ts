import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { EventController } from "./event.controller";

const router = express.Router();
router.get("/company-events", authMiddleware(role.company_owner), EventController.companyAllEvents)

export const EventRoutes = router;