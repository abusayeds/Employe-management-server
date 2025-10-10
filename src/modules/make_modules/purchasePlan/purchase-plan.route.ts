import express from "express";

import { purchasePlanController } from "./purchase-plan.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();

router.post(
  "/purchase/:subs_id",
  authMiddleware(role.company_owner),
  purchasePlanController.purchasePlan,
);

export const PurchasePlanRoutes = router;
