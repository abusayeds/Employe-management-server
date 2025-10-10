import express from "express";

import { attendanceRequestController } from "./attendance.controller";
import { authMiddleware } from "../../../../middlewares/auth";
import { role } from "../../../../utils/role";

const router = express.Router();
router.post(
  "/create",
  authMiddleware(role.employee),
  attendanceRequestController.createAttendanceRequest,
);
router.get(
  "/all",
  authMiddleware(role.company_owner, role.branch, role.inspector),
  attendanceRequestController.allAttendanceRequest,
);

export const attendanceRequestRoutes = router;
