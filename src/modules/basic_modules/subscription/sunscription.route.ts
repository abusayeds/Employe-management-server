import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { subscriptionController } from "./subscription.controller";

const router = express.Router();
router.get("/all-subscriptions", authMiddleware(role.company_owner), subscriptionController.allSubscriptions);
router.put("/update-subscription/:id", authMiddleware(role.super_admin), subscriptionController.updateSubscription);

export const SubscriptionRoutes = router;