import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";


const router = express.Router();
router.post("/create-employee", authMiddleware(role.company_owner),);

export const employeeRoutes = router;  