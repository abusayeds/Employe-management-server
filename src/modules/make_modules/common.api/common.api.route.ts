import express from "express";

import { commonController } from "./common.api.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
// import { dashboardCompany } from "../company/company.controller";

const router = express.Router();

router.get(
  "/dashboard",
  authMiddleware(
    role.super_admin,
    role.collaborator,
    role.company_owner,
    role.branch,
    role.inspector,
  ),
  commonController.dashboard,
);

// router.get("/dashboard-company", authMiddleware(role.company_owner), dashboardCompany);

router.get(
  "/company-list",
  authMiddleware(role.super_admin, role.collaborator),
  commonController.companyList,
);
router.get(
  "/company-details/:company_id",
  authMiddleware(role.super_admin, role.collaborator, role.inspector),
  commonController.companyDetails,
);
router.get(
  "/branch-details/:branch_id",
  authMiddleware(role.super_admin, role.collaborator, role.company_owner, role.inspector),
  commonController.branchDetails,
);
export const commonRoutes = router;
