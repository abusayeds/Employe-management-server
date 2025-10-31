import express from "express";

import { getMyNotifications } from "./notification.controller";
import { notifucationService } from "./notification.service";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();

// router.get("/", getMyNotification);
router.get(
  "/",
  authMiddleware(role.company_owner, role.super_admin, role.super_admin, role.employee),
  getMyNotifications,
);
export const NotificationRoutes = router;
