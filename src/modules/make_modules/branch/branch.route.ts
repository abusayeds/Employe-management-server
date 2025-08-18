import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { branchController } from "./branch.controller";

const router = express.Router();
router.post("/create-branch", authMiddleware(role.company_owner), branchController.createBranch);

export const BranchRoutes = router;