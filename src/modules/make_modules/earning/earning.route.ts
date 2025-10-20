import express from "express";

import { earniongController } from "./earning.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();
router.get("/my-earning", authMiddleware(role.super_admin), earniongController.getEarningHistory);
router.get(
  "/collaborator-earning",
  authMiddleware(role.collaborator),
  earniongController.getCollaboratorEarningHistory,
);

router.get(
  "/transaction-history",
  authMiddleware(role.collaborator),
  earniongController.getCollaboratorTransaction,
);
export const earningRoutes = router;
