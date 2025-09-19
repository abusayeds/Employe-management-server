import express from "express";
import uploadRouter from "../fileUpload/route";
import { AboutRoutes } from "../modules/basic_modules/About/About.route";
import { NotificationRoutes } from "../modules/basic_modules/notifications/notification.route";
import { PrivacyRoutes } from "../modules/basic_modules/privacy/Privacy.route";
import { SubscriptionRoutes } from "../modules/basic_modules/subscription/sunscription.route";
import { TermsRoutes } from "../modules/basic_modules/Terms/Terms.route";
import { UserRoutes } from "../modules/basic_modules/user/user.route";
import { AnnouncementRoutes } from "../modules/make_modules/announcement/announcement.route";
import { attendanceRoutes } from "../modules/make_modules/attendance/attendance.route";
import { BranchRoutes } from '../modules/make_modules/branch/branch.route';
import { CollaboratorRoutes } from "../modules/make_modules/collaborator/collaborator.route";
import { employeeRoutes } from '../modules/make_modules/employee/employee.route';
import { EventRoutes } from "../modules/make_modules/event/event.route";
import { HolidayRoutes } from "../modules/make_modules/holiday/holiday.route";
import { LeavesRoutes } from '../modules/make_modules/leave-Balance/leaveBalance.route';
import { LeavesRequestRoutes } from "../modules/make_modules/leaveRequest/leaveRequest.route";
import { quotesRoutes } from "../modules/make_modules/quotes/quotes.route";
import { superAdminRoutes } from "../modules/make_modules/super-admin/super-admin.route";
import { companyRoutes } from './../modules/make_modules/company/company.route';
import { PurchasePlanRoutes } from "../modules/make_modules/purchasePlan/purchase-plan.route";


const router = express.Router();

router.use("/api/v1/user", UserRoutes);
router.use("/api/v1/terms", TermsRoutes);
router.use("/api/v1/about", AboutRoutes);
router.use("/api/v1/privacy", PrivacyRoutes);
router.use("/api/v1/upload", uploadRouter);
router.use("/api/v1/notification", NotificationRoutes);
router.use("/api/v1/collaborator", CollaboratorRoutes);
router.use("/api/v1/company", companyRoutes);
router.use("/api/v1/employee", employeeRoutes);
router.use("/api/v1/branch", BranchRoutes);
router.use("/api/v1/leaves", LeavesRoutes);
router.use("/api/v1/event", EventRoutes);
router.use("/api/v1/announcement", AnnouncementRoutes);
router.use("/api/v1/leave-request", LeavesRequestRoutes);
router.use("/api/v1/attendance", attendanceRoutes);
router.use("/api/v1/holiday", HolidayRoutes);
router.use("/api/v1/super-admin", superAdminRoutes);
router.use("/api/v1/subscription", SubscriptionRoutes);
router.use("/api/v1/quotes", quotesRoutes);
router.use("/api/v1/plan", PurchasePlanRoutes);

export default router;
