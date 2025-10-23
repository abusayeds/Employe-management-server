import express from "express";

import { subscriptionController } from "./subscription.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();
router.get(
  "/",
  authMiddleware(role.company_owner, role.super_admin),
  subscriptionController.allSubscriptions,
);
// router.get(
//   "/:id",
//   authMiddleware(role.company_owner, role.super_admin),
//   subscriptionController.getSingleSubscription,
// );
// router.put(
//   "/update-subscription/:id",
//   authMiddleware(role.super_admin),
//   subscriptionController.updateSubscription,
// );

router
  .route("/:id")
  .get(
    authMiddleware(role.company_owner, role.super_admin),
    subscriptionController.getSingleSubscription,
  )
  .put(authMiddleware(role.super_admin), subscriptionController.updateSubscription);
// .put(
//   authMiddleware(role.super_admin),
//   subscriptionController.updateSubscription,
// );

export const SubscriptionRoutes = router;
