import { work_Shift } from './../employee/employee.constant';
import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { attendanceController } from "./attendance.controller";
import { chechAttendance } from "./attendance.validation";
import moment, { Moment } from "moment";
import { UserModel } from "../../basic_modules/user/user.model";
import { Attendance, AttendenceStatus } from "./attendance.model";
import { HolidayModel } from '../holiday/holiday.model';
import { TAttendance } from './attendance.interface';
import { LeaveModel } from '../leave-Balance/laveBalace.model';
import { attendanceService } from './attendance.service';


const router = express.Router();
router.post("/", authMiddleware(role.employee),
    (req, res, next) => chechAttendance(req, next),
    attendanceController.createAttendance);


export const attendanceRoutes = router;