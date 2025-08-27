import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import zodValidation from "../../../middlewares/zodValidationHandler";
import { role } from "../../../utils/role";
import {
  BlockUser,
  deleteUser,
  userController,
} from "./user.controller";
import { userValidation } from "./user.validation";
const router = express.Router();
router.post("/create", authMiddleware(role.company_owner), userController.registerUser,);
router.post("/verify-otp", userController.verifyOTP);
router.post("/login", userController.loginUser);
router.post("/forget-password", userController.forgotPassword);
router.post("/verify-forget-otp", userController.verifyForgotPasswordOTP);
router.post("/resend", userController.resendOTP);
router.post("/reset-password", zodValidation(userValidation.resetPassWordValidation), userController.resetPassword);
router.post("/change-password", userController.changePassword);
router.post("/update", zodValidation(userValidation.updateUserValidation), userController.updateUser);
router.get("/my-profile", authMiddleware(role.super_admin, role.inspector, role.employee, role.company_owner, role.collaborator, role.branch),
  userController.myProfile);
router.get("/all-user", authMiddleware(role.super_admin), userController.getAllUsers);
router.post("/block-user", authMiddleware(role.super_admin), BlockUser);
router.post("/delete", authMiddleware(role.super_admin), deleteUser);

export const UserRoutes = router;
