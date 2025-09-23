import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { earniongController } from "./earning.controller";


const router = express.Router();
router.get('/my-earning', authMiddleware(role.super_admin), earniongController.getEarningHistory)

export const earningRoutes = router;