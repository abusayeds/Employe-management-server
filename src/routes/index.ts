import { companyRoutes } from './../modules/make_modules/company/company.route';
import express from "express";
import { AboutRoutes } from "../modules/basic_modules/About/About.route";
import { NotificationRoutes } from "../modules/basic_modules/notifications/notification.route";
import { PrivacyRoutes } from "../modules/basic_modules/privacy/Privacy.route";
import { TermsRoutes } from "../modules/basic_modules/Terms/Terms.route";
import { UserRoutes } from "../modules/basic_modules/user/user.route";
import { CollaboratorRoutes } from "../modules/make_modules/collaborator/collaborator.route";
import { employeeRoutes } from '../modules/make_modules/employee/employee.route';
import { BranchRoutes } from '../modules/make_modules/branch/branch.route';


const router = express.Router();

router.use("/api/v1/user", UserRoutes);
router.use("/api/v1/terms", TermsRoutes);
router.use("/api/v1/about", AboutRoutes);
router.use("/api/v1/privacy", PrivacyRoutes);
router.use("/api/v1/notification", NotificationRoutes);

router.use("/api/v1/collaborator", CollaboratorRoutes);
router.use("/api/v1/company", companyRoutes);
router.use("/api/v1/employee", employeeRoutes);
router.use("/api/v1/branch", BranchRoutes);

export default router;
