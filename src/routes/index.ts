import express from "express";
import uploadRouter from "../fileUpload/route";
import { managementRoutes } from "../modules/basic_modules/management/management.route";
import { NotificationRoutes } from "../modules/basic_modules/notifications/notification.route";
import { SubscriptionRoutes } from "../modules/basic_modules/subscription/sunscription.route";
import { UserRoutes } from "../modules/basic_modules/user/user.route";
import { AnnouncementRoutes } from "../modules/make_modules/announcement/announcement.route";
import { attendanceRoutes } from "../modules/make_modules/attendance/attendance.route";
import { BranchRoutes } from '../modules/make_modules/branch/branch.route';
import { CollaboratorRoutes } from "../modules/make_modules/collaborator/collaborator.route";
import { earningRoutes } from "../modules/make_modules/earning/earning.route";
import { employeeRoutes } from '../modules/make_modules/employee/employee.route';
import { EventOrHolidayRoutes } from "../modules/make_modules/eventOrHoliday/eventOrHoliday.route";
import { LeavesRoutes } from '../modules/make_modules/leave-Balance/leaveBalance.route';
import { LeavesRequestRoutes } from "../modules/make_modules/leaveRequest/leaveRequest.route";
import { PurchasePlanRoutes } from "../modules/make_modules/purchasePlan/purchase-plan.route";
import { quotesRoutes } from "../modules/make_modules/quotes/quotes.route";
import { superAdminRoutes } from "../modules/make_modules/super-admin/super-admin.route";
import { companyRoutes } from './../modules/make_modules/company/company.route';


const router = express.Router();

router.use("/api/v1/user", UserRoutes);
router.use("/api/v1/management", managementRoutes);
router.use("/api/v1/upload", uploadRouter);
router.use("/api/v1/notification", NotificationRoutes);
router.use("/api/v1/collaborator", CollaboratorRoutes);
router.use("/api/v1/company", companyRoutes);
router.use("/api/v1/employee", employeeRoutes);
router.use("/api/v1/branch", BranchRoutes);
router.use("/api/v1/leaves", LeavesRoutes);
router.use("/api/v1/announcement", AnnouncementRoutes);
router.use("/api/v1/leave-request", LeavesRequestRoutes);
router.use("/api/v1/attendance", attendanceRoutes);
router.use("/api/v1/eventOrHoliday", EventOrHolidayRoutes);
router.use("/api/v1/super-admin", superAdminRoutes);
router.use("/api/v1/subscription", SubscriptionRoutes);
router.use("/api/v1/quotes", quotesRoutes);
router.use("/api/v1/plan", PurchasePlanRoutes);
router.use("/api/v1/earning", earningRoutes);

export default router;
