import express from "express";

import { userController } from "./user.controller";
import { userValidation } from "./user.validation";
import { authMiddleware } from "../../../middlewares/auth";
import zodValidation from "../../../middlewares/zodValidationHandler";
import { role } from "../../../utils/role";
const router = express.Router();

router.get("/my-inspectors", authMiddleware(role.company_owner), userController.myInspectors);
router.get("/inspectors/:companyId", authMiddleware(role.super_admin, role.collaborator, role.inspector), userController.myInspectors);
router.put(
  "/change-password",
  authMiddleware(
    role.super_admin,
    role.inspector,
    role.employee,
    role.company_owner,
    role.collaborator,
    role.branch,
  ),
  userController.changePassword,
);
router.post("/create", authMiddleware(role.company_owner), userController.registerUser);
router.post("/verify-otp", userController.verifyOTP);
router.post("/login", userController.loginUser);
router.post("/forget-password", userController.forgotPassword);
router.post("/verify-forget-otp", userController.verifyForgotPasswordOTP);
router.post("/resend", userController.resendOTP);
router.post(
  "/reset-password",
  zodValidation(userValidation.resetPassWordValidation),
  userController.resetPassword,
);

router.post(
  "/update",
  authMiddleware(
    role.super_admin,
    role.inspector,
    role.employee,
    role.company_owner,
    role.collaborator,
    role.branch,
  ),
  userController.updateUser,
);
router.get(
  "/my-profile",
  authMiddleware(
    role.super_admin,
    role.inspector,
    role.employee,
    role.company_owner,
    role.collaborator,
    role.branch,
  ),
  userController.myProfile,
);

router.post(
  "/delete/:user_id",
  authMiddleware(role.super_admin, role.company_owner),
  userController.deleteUser,
);

export const UserRoutes = router;
