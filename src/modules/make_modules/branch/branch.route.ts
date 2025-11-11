import express from "express";

import { branchController } from "./branch.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { subscriptionBenefit, subscriptionBenefitCheck } from "../../../middlewares/subscrption.validation";

const router = express.Router();
router.post(
  "/create-branch",
  authMiddleware(role.company_owner),
  (req, res, next) => subscriptionBenefitCheck(req, subscriptionBenefit.creating_branch, next),
  branchController.createBranch,
);
router.get("/my-branch", authMiddleware(role.company_owner), branchController.myBranches);
router.get(
  "/:id",
  authMiddleware(role.super_admin, role.company_owner, role.collaborator, role.inspector),
  branchController.myBranches,
);
router.put(
  "/update-branch/:branch_id",
  authMiddleware(role.company_owner),
  branchController.updateBranch,
);

export const BranchRoutes = router;
