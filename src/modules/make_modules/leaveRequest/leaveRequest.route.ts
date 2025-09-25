import express from "express";

import { leavesRequestController } from "./leaveRequest.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();
router.post(
  "/create-leaves-request/:leave_id",
  authMiddleware(role.employee),
  leavesRequestController.createLeavesRequest,
);
router.get(
  "/all-request/",
  authMiddleware(role.company_owner, role.branch),
  leavesRequestController.allRequest,
);
router.post("/hendle-request/:id", leavesRequestController.hendleRequest);
export const LeavesRequestRoutes = router;
