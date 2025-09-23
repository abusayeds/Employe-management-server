import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { attendanceController } from "./attendance.controller";
import { chechAttendance } from "./attendance.validation";


const router = express.Router();
router.post("/", authMiddleware(role.employee),
    (req, res, next) => chechAttendance(req, next),
    attendanceController.createAttendance);

export const attendanceRoutes = router;