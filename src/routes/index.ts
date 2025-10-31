import type { Router } from "express";
import express from "express";

import uploadRouter from "../fileUpload/route";
import { managementRoutes } from "../modules/basic_modules/management/management.route";
import { NotificationRoutes } from "../modules/basic_modules/notifications/notification.route";
import { SubscriptionRoutes } from "../modules/basic_modules/subscription/sunscription.route";
import { UserRoutes } from "../modules/basic_modules/user/user.route";
import { AnnouncementRoutes } from "../modules/make_modules/announcement/announcement.route";
import { attendanceRequestRoutes } from "../modules/make_modules/attendance/attendance.request/attendance.request.route";
import { attendanceRoutes } from "../modules/make_modules/attendance/attendance.route";
import { BranchRoutes } from "../modules/make_modules/branch/branch.route";
import { CollaboratorRoutes } from "../modules/make_modules/collaborator/collaborator.route";
import { commonRoutes } from "../modules/make_modules/common.api/common.api.route";
import { conversationRoutes } from "../modules/make_modules/conversation/conversation.route";
import { earningRoutes } from "../modules/make_modules/earning/earning.route";
import { employeeRoutes } from "../modules/make_modules/employee/employee.route";
import { EventOrHolidayRoutes } from "../modules/make_modules/eventOrHoliday/eventOrHoliday.route";
import { LeavesRoutes } from "../modules/make_modules/leave-Balance/leaveBalance.route";
import { LeavesRequestRoutes } from "../modules/make_modules/leaveRequest/leaveRequest.route";
import { messageRoutes } from "../modules/make_modules/message/message.route";
import { PurchasePlanRoutes } from "../modules/make_modules/purchasePlan/purchase-plan.route";
import { quotesRoutes } from "../modules/make_modules/quotes/quotes.route";
import { superAdminRoutes } from "../modules/make_modules/super-admin/super-admin.route";
import { transactionRouter } from "../modules/make_modules/transaction/transaction.route";
import { withdrawRouter } from "../modules/make_modules/withdraw/withdraw.route";
import { companyRoutes } from "./../modules/make_modules/company/company.route";

const router = express.Router();

const routeMappings: { path: string; handler: Router }[] = [
  { path: "user", handler: UserRoutes },
  { path: "management", handler: managementRoutes },
  { path: "upload", handler: uploadRouter },
  { path: "notifications", handler: NotificationRoutes },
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
  { path: "earning", handler: earningRoutes },
  { path: "", handler: commonRoutes },
  { path: "attendance-request", handler: attendanceRequestRoutes },
  { path: "withdraws", handler: withdrawRouter },
  { path: "transaction", handler: transactionRouter },
  { path: "conversation", handler: conversationRoutes },
  { path: "message", handler: messageRoutes },
];

// Loop and register
routeMappings.forEach(({ path, handler }) => {
  router.use(`/api/v1/${path}`, handler);
});

export default router;
