import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { CollaboratorController } from "./collaborator.controller";

const router = express.Router();
router.post("/create-collaborator", authMiddleware(role.super_admin), CollaboratorController.createColaborator);
router.put("/update-collaborator/:userId", authMiddleware(role.super_admin), CollaboratorController.updateColaborator);
router.delete("/delete-collaborator/:userId", authMiddleware(role.super_admin), CollaboratorController.deleteColaborator);

export const CollaboratorRoutes = router;