import express from "express";

import { getEmployAllConversation } from "./conversation.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();

router.get(
  "/my-conversation",
  authMiddleware(role.employee, role.company_owner),
  getEmployAllConversation,
);
// router.get(
//   "/convarsation-between/:employee_id",
//   authMiddleware(role.employee),
//   getCoversationByEmployeeId,
// );

export const conversationRoutes = router;
