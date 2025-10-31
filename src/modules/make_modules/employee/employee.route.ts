import express from "express";

import { employeeController } from "./employee.controller";
import { EmployeeCreationValidation } from "./utils";
import { authMiddleware } from "../../../middlewares/auth";
import {
  subscriptionBenefit,
  subscriptionBenefitCheck,
} from "../../../middlewares/subscrption.validation";
import { role } from "../../../utils/role";

const router = express.Router();
router.post(
  "/create-employee",
  authMiddleware(role.company_owner, role.branch),
  // (req, res, next) => subscriptionBenefitCheck(req, subscriptionBenefit.creating_employee, next),
  (req, res, next) => EmployeeCreationValidation(req.body, next),
  employeeController.createEmployeeWithConversation,
);
router.post(
  "/create-employee-with-conversation",
  authMiddleware(role.company_owner, role.branch),
  // (req, res, next) => subscriptionBenefitCheck(req, subscriptionBenefit.creating_employee, next),
  (req, res, next) => EmployeeCreationValidation(req.body, next),
  employeeController.createEmployeeWithConversation,
);
router.get(
  "/my-employees",
  authMiddleware(role.company_owner, role.branch, role.inspector),
  employeeController.myEmployees,
);
router.get(
  "/list/:id",
  authMiddleware(role.super_admin, role.branch, role.company_owner),
  employeeController.myEmployees,
);
router
  .route("/:id")
  .put(
    authMiddleware(role.company_owner, role.branch),
    // (req, res, next) => subscriptionBenefitCheck(req, subscriptionBenefit.creating_employee, next),
    (req, res, next) => EmployeeCreationValidation(req.body, next),
    employeeController.updateEmployee,
  )
  .get(
    authMiddleware(role.company_owner, role.branch, role.employee, role.super_admin),
    employeeController.getEmployeeRecordsById,
  );

export const employeeRoutes = router;
