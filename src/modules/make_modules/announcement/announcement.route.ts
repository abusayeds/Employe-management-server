import express from "express";

import { announcementController } from "./announcement.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();
router.post(
  "/create-announcement",
  authMiddleware(role.company_owner),
  announcementController.createAnnouncement,
);
router.get(
  "/all-announcement",
  authMiddleware(role.company_owner, role.employee),
  announcementController.allAnnouncement,
);

export const AnnouncementRoutes = router;
