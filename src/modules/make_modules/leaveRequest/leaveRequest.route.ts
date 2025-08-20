import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { leavesRequestController } from "./leaveRequest.controller";

const router = express.Router();
router.post("/create-leaves-request/:leave_id", authMiddleware(role.employee), leavesRequestController.createLeavesRequest);

export const LeavesRequestRoutes = router;