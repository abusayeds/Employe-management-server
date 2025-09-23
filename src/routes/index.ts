import express, { Router } from "express";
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
import { EventOrHolidayRoutes } from "../modules/make_modules/eventOrHoliday/eventOrHoliday.route";
import { LeavesRoutes } from '../modules/make_modules/leave-Balance/leaveBalance.route';
import { LeavesRequestRoutes } from "../modules/make_modules/leaveRequest/leaveRequest.route";
import { PurchasePlanRoutes } from "../modules/make_modules/purchasePlan/purchase-plan.route";
import { quotesRoutes } from "../modules/make_modules/quotes/quotes.route";
import { superAdminRoutes } from "../modules/make_modules/super-admin/super-admin.route";
import { companyRoutes } from './../modules/make_modules/company/company.route';


const router = express.Router();


const routeMappings: { path: string; handler: Router }[] = [
  { path: "user", handler: UserRoutes },
  { path: "terms", handler: TermsRoutes },
  { path: "about", handler: AboutRoutes },
  { path: "privacy", handler: PrivacyRoutes },
  { path: "upload", handler: uploadRouter },
  { path: "notification", handler: NotificationRoutes },
  { path: "collaborator", handler: CollaboratorRoutes },
  { path: "company", handler: companyRoutes },
  { path: "employee", handler: employeeRoutes },
  { path: "branch", handler: BranchRoutes },
  { path: "leaves", handler: LeavesRoutes },
  { path: "announcement", handler: AnnouncementRoutes },
  { path: "leave-request", handler: LeavesRequestRoutes },
  { path: "attendance", handler: attendanceRoutes },
  { path: "eventOrHoliday", handler: EventOrHolidayRoutes },
  { path: "super-admin", handler: superAdminRoutes },
  { path: "subscription", handler: SubscriptionRoutes },
  { path: "quotes", handler: quotesRoutes },
  { path: "plan", handler: PurchasePlanRoutes },
];

// Loop and register
routeMappings.forEach(({ path, handler }) => {
  router.use(`api/v1${path}`, handler);
});

export default router;
