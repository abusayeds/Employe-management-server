import express from "express";

import { requestWithdraw } from "./withdraw.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();
router.post("/create", authMiddleware(role.collaborator), requestWithdraw);
