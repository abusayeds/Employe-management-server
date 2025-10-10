import express from "express";

import { quotesController } from "./quotes.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();
router.post(
  "/create",
  authMiddleware(role.super_admin, role.company_owner),
  quotesController.createQuote,
);
router.get(
  "/all",
  authMiddleware(role.super_admin, role.company_owner, role.employee),
  quotesController.getAllQuotes,
);
router.get(
  "/single/:id",
  authMiddleware(role.super_admin, role.company_owner, role.employee),
  quotesController.getSingleQuote,
);
router.put(
  "/update/:id",
  authMiddleware(role.super_admin, role.company_owner, role.employee),
  quotesController.updateQuote,
);
router.delete(
  "/delete/:id",
  authMiddleware(role.super_admin, role.company_owner, role.employee),
  quotesController.deleteQuote,
);

export const quotesRoutes = router;
