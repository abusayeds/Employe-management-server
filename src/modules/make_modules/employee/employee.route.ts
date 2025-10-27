import express from "express";

import { employeeController } from "./employee.controller";
import { EmployeeCreationValidation } from "./utils";
import { authMiddleware } from "../../../middlewares/auth";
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
router.put(
  "/:id",
  authMiddleware(role.company_owner, role.branch),
  // (req, res, next) => subscriptionBenefitCheck(req, subscriptionBenefit.creating_employee, next),
  (req, res, next) => EmployeeCreationValidation(req.body, next),
  employeeController.updateEmployee,
);
router.get("/my-employees", authMiddleware(role.company_owner), employeeController.myEmployees);
router.get("/:id", employeeController.getEmployeeRecordsById);
router.get("/my-employees", authMiddleware(role.company_owner), employeeController.myEmployees);

export const employeeRoutes = router;
