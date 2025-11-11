import express from "express";

import { leavesController } from "./leavesBalance.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();
router.post("/create-leaves", authMiddleware(role.company_owner), leavesController.createLeaves);
router.get(
  "/company-leaves",
  authMiddleware(role.company_owner, role.employee),
  leavesController.companyLeaves,
);
router.put("/update/:id", authMiddleware(role.company_owner), leavesController.updateLeave);
router.delete("/delete/:id", authMiddleware(role.company_owner), leavesController.deleteLeave);
router
  .route("/")
  .get(
    authMiddleware(role.company_owner, role.employee, role.super_admin, role.branch, role.collaborator, role.inspector),
    leavesController.individualLeaveSummary,
  );

export const LeavesRoutes = router;
