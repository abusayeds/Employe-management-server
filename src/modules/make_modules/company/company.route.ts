import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { companyController } from "./company.controller";


const router = express.Router();
router.post("/create-company", authMiddleware(role.collaborator, role.super_admin), companyController.createCompany);

export const companyRoutes = router;