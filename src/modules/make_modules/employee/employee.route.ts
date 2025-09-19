import express from "express";
import { authMiddleware } from "../../../middlewares/auth";
import { role } from "../../../utils/role";
import { employeeController } from "./employee.controller";
import { EmployeeCreationValidation } from "./utils";


const router = express.Router();
router.post(
    "/create-employee",
    authMiddleware(role.company_owner, role.branch),
    (req, res, next) => EmployeeCreationValidation(req.body, next),
    employeeController.createEmployee
);
router.get('/my-employees', authMiddleware(role.company_owner), employeeController.myEmployees)

export const employeeRoutes = router;