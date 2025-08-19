import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { EventController } from "./event.controller";

const router = express.Router();
router.post("/create-event", authMiddleware(role.company_owner), EventController.createEvent);

export const EventRoutes = router;