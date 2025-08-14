import express from "express";

import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { createAbout, getAllAbout, updateAbout } from "./About.controller";

const router = express.Router();
router.post("/create", authMiddleware(role.super_admin), createAbout);
router.get("/", getAllAbout);
router.post("/update", updateAbout);

export const AboutRoutes = router;
