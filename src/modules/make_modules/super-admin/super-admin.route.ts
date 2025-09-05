import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { superAdminController } from "./super-admin.controller";

const router = express.Router();

router.get("/dashboard", authMiddleware(role.super_admin), superAdminController.superAdminDashboard);
router.get("/company-list", authMiddleware(role.super_admin), superAdminController.superAdminCompanyList);

export const superAdminRoutes = router;