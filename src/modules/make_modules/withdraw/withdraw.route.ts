import express from "express";

import { getWithdrawList, requestWithdraw } from "./withdraw.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();
router
  .route("/")
  .post(authMiddleware(role.collaborator, role.super_admin), requestWithdraw)
  .get(getWithdrawList);
export const withdrawRouter = router;
