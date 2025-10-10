import express from "express";

import { attendanceController } from "./attendance.controller";
import { chechAttendance } from "./attendance.validation";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();
router.post(
  "/",
  authMiddleware(role.employee),
  (req, res, next) => chechAttendance(req, next),
  attendanceController.createAttendance,
);

router.get(
  "/check",
  authMiddleware(role.employee),
  (req, res, next) => chechAttendance(req, next),
  attendanceController.createAttendance,
);

export const attendanceRoutes = router;
