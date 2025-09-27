import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { superAdminController } from "./super-admin.controller";

const router = express.Router();
router.get(
  "/all-collaborators",
  authMiddleware(role.super_admin),
  superAdminController.allCollaborators,
);
export const superAdminRoutes = router;
