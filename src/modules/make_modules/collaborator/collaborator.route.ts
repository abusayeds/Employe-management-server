import express from "express";

import { CollaboratorController } from "./collaborator.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();
router.post(
  "/create-collaborator",
  authMiddleware(role.super_admin),
  CollaboratorController.createColaborator,
);
router.put(
  "/update-collaborator/:userId",
  authMiddleware(role.super_admin),
  CollaboratorController.updateColaborator,
);

export const CollaboratorRoutes = router;
