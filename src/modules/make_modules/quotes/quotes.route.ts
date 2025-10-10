import express from "express";

import { quotesController } from "./quotes.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();
router.post("/create", authMiddleware(role.super_admin), quotesController.createQuote);
router.get("/all", authMiddleware(role.super_admin), quotesController.getAllQuotes);
router.get("/single/:id", authMiddleware(role.super_admin), quotesController.getSingleQuote);
router.put("/update/:id", authMiddleware(role.super_admin), quotesController.updateQuote);
router.delete("/delete/:id", authMiddleware(role.super_admin), quotesController.deleteQuote);

export const quotesRoutes = router;
