import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { announcementController } from "./announcement.controller";

const router = express.Router();
router.post("/create-announcement", authMiddleware(role.company_owner), announcementController.createAnnouncement);

export const AnnouncementRoutes = router;