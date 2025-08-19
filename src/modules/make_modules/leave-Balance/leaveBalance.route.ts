import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { leavesController } from "./leravesBalance.controller";

const router = express.Router();
router.post("/create-leaves", authMiddleware(role.company_owner), leavesController.createLeaves);

export const LeavesRoutes = router;