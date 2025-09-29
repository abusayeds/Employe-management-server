import express from "express";

import { superAdminController } from "./super-admin.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();
router.get(
  "/all-collaborators",
  authMiddleware(role.super_admin),
  superAdminController.allCollaborators,
);
export const superAdminRoutes = router;
