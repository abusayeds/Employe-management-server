import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { attendanceController } from "./attendance.controller";


const router = express.Router();
router.post("/", authMiddleware(role.employee), attendanceController.createAttendance);

export const attendanceRoutes = router;