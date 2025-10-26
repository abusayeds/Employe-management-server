import express from "express";

// import { attendanceRequestController } from "./attendance.controller";
import { attendanceRequestController } from "./attendance.controller";
import { authMiddleware } from "../../../../middlewares/auth";
import { role } from "../../../../utils/role";

const router = express.Router();

router
  .route("/")
  .get(
    authMiddleware(role.company_owner, role.branch, role.inspector),
    attendanceRequestController.allAttendanceRequest,
  )
  .post(authMiddleware(role.employee), attendanceRequestController.createAttendanceRequest);

router
  .route("/:attendance_id")
  .patch(
    authMiddleware(role.company_owner, role.branch, role.inspector),
    attendanceRequestController.updateAttendance,
  )
  .get(
    authMiddleware(role.company_owner, role.branch, role.inspector, role.employee),
    attendanceRequestController.getAttendanceRequestByAttendanceIdController,
  );
export const attendanceRequestRoutes = router;
