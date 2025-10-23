import express from "express";

import { companyController } from "./company.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();
router.post(
  "/create-company",
  authMiddleware(role.collaborator, role.super_admin),
  companyController.createCompany,
);
router.get(
  "/:company_user_id",
  authMiddleware(role.collaborator, role.super_admin),
  companyController.getSingleCompany,
);
router.post("/gobal-calander", authMiddleware(role.company_owner), companyController.gobalCalander);

export const companyRoutes = router;
