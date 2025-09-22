import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { superAdminController } from "./super-admin.controller";

const router = express.Router();

router.get("/dashboard", authMiddleware(role.super_admin), superAdminController.superAdminDashboard);
router.get("/company-list", authMiddleware(role.super_admin), superAdminController.companyList);
router.get("/branch-list/:branch_id", authMiddleware(role.super_admin), superAdminController.branchDetails);
router.get("/company-details/:company_id", authMiddleware(role.super_admin), superAdminController.companyDetails);
router.get('/all-collaborators', authMiddleware(role.super_admin), superAdminController.allCollaborators);
export const superAdminRoutes = router;