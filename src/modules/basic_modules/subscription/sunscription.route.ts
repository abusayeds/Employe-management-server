import express from "express";

import { subscriptionController } from "./subscription.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();
router.get(
  "/all-subscriptions",
  authMiddleware(role.company_owner, role.super_admin),
  subscriptionController.allSubscriptions,
);
router.put(
  "/update-subscription/:id",
  authMiddleware(role.super_admin),
  subscriptionController.updateSubscription,
);

export const SubscriptionRoutes = router;
