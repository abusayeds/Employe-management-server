import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { purchasePlanController } from "./purchase-plan.controller";

const router = express.Router();

router.post("/purchase/:subs_id", authMiddleware(role.company_owner), purchasePlanController.purchasePlan);

export const PurchasePlanRoutes = router