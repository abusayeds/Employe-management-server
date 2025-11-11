import express from "express";

import { adminPayByCollaborator, getWithdrawList, requestWithdraw } from "./withdraw.controller";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";

const router = express.Router();
router.post("/", authMiddleware(role.collaborator, role.super_admin), requestWithdraw)
router.get("/", getWithdrawList)
// .route("/")
// .post(authMiddleware(role.collaborator, role.super_admin), requestWithdraw)
// .get();
router.post("/payment", authMiddleware(role.super_admin), adminPayByCollaborator)


export const withdrawRouter = router;
