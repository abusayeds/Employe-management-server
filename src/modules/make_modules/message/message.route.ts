import express from "express";

import { getMyMessage, sendMessage } from "./message.controller";
import { authMiddleware } from "../../../middlewares/auth";
import upload from "../../../middlewares/fileUploadNormal";
import { role } from "../../../utils/role";

const router = express.Router();

router.post(
  "/send-message/:conversation_id",
  authMiddleware(role.employee, role.company_owner),
  upload.single("file"),
  sendMessage,
);

router.get(
  "/my-messages/:conversation_id",
  authMiddleware(role.employee, role.company_owner),
  getMyMessage,
);
export const messageRoutes = router;
