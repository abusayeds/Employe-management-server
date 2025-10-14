import express from "express";

import { attendanceController } from "./attendance.controller";
import { chechAttendance } from "./attendance.validation";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();

router
  .route("/")
  .post(
    authMiddleware(role.employee),
    (req, res, next) => chechAttendance(req, next),
    attendanceController.createAttendance,
  )
  .get(authMiddleware(role.employee), attendanceController.getTodaysAttendance);
// router.post("/", authMiddleware(role.employee), attendanceController.createAttendance);

export const attendanceRoutes = router;
