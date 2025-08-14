import express from "express";


import { createTerms, getAllTerms, updateTerms } from "./Terms.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();
router.post("/create", authMiddleware(role.super_admin), createTerms);
router.get("/", getAllTerms);
router.post("/update", updateTerms);

export const TermsRoutes = router;
