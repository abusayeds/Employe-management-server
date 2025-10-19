/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Request, Response } from "express";
import httpStatus from "http-status";
import jwt from "jsonwebtoken";

import type { IUser } from "./user.interface";
import { UserModel } from "./user.model";
import { getStoredOTP, userService } from "./user.service";
import { JWT_SECRET_KEY } from "../../../config";
import AppError from "../../../errors/AppError";
import { tokenDecoded } from "../../../middlewares/decoded";
import catchAsync from "../../../utils/catchAsync";
import { role } from "../../../utils/role";
import sendResponse from "../../../utils/sendResponse";
import { checkEmailFormat, checkUserExists } from "../../../utils/utils";
import BranchModel from "../../make_modules/branch/branch.model";
import { CollaboratorModel } from "../../make_modules/collaborator/collaborator.model";
import { CompanyModel } from "../../make_modules/company/company.model";
import { EmployeeModel } from "../../make_modules/employee/employee.model";

// import { Request } from 'express';

export interface CustomRequest extends Request {
  user?: any;
}
const registerUser = catchAsync(async (req: CustomRequest, res: Response) => {
  const user = await UserModel.findById(req.user._id).populate("company");
  console.log("sdafsdf");
  const { email, name, inspectorTitle, address } = req.body;
  if (!inspectorTitle) {
    throw new AppError(httpStatus.BAD_REQUEST, " name is requred ! ");
  }
  if (!address) {
    throw new AppError(httpStatus.BAD_REQUEST, " address is requred ! ");
  }
  if (!name) {
    throw new AppError(httpStatus.BAD_REQUEST, " name is requred ! ");
  }
  req.body.company_id = user?._id; // when crating then user company_id with ref usemodel  , not to connect
  req.body.inspectorName = name;
  req.body.inspectoraddress = address;
  req.body.role = role.inspector;
  req.body.is_email_verified = true;
  if (!email) {
    throw new AppError(httpStatus.BAD_REQUEST, "email is required.");
  }
  await checkEmailFormat(email);
  const result = await userService.createUserDB(req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Inspector  registered successfully ",
    data: result,
  });
});
const verifyOTP = catchAsync(async (req: Request, res: Response) => {
  const { otp } = req.body;
  const { decoded }: any = await tokenDecoded(req, res);
  const email = decoded.email;
  const storedOTP = await getStoredOTP(email);
  if (!storedOTP || storedOTP !== otp) {
    throw new AppError(httpStatus.BAD_REQUEST, "Invalid or expired OTP");
  }
  const result = await userService.verifyOtpDB(email);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Registration successful.",
    data: result,
  });
});

const loginUser = catchAsync(async (req: Request, res: Response) => {
  const { email, password, remember } = req.body;
  const user = await userService.loginDB(email, password);
  const Token = (payload: any, remember: boolean): string => {
    const expiresIn = remember ? "30d" : "1d";
    return jwt.sign(payload, JWT_SECRET_KEY as string, { expiresIn });
  };

  const token = Token(
    {
      user: {
        _id: user._id,
        email: user.email,
        role: user.role,

        is_email_verified: user.is_email_verified,
      },
    },
    remember,
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Login complete!",
    data: {
      user,
      token,
    },
  });
});

const forgotPassword = catchAsync(async (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) {
    throw new AppError(httpStatus.BAD_REQUEST, "Please provide an email.");
  }
  const otp = await userService.forgotPasswordDB(email);
  const token = jwt.sign({ email, forgot: "forgot" }, JWT_SECRET_KEY as string, {
    expiresIn: "7d",
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "OTP sent to your email. Please check!",
    data: {
      token: token,
      otp,
    },
  });
});

const verifyForgotPasswordOTP = catchAsync(async (req: Request, res: Response) => {
  const { otp } = req.body;
  if (!otp) {
    throw new AppError(httpStatus.BAD_REQUEST, "otp is required");
  }
  const { decoded }: any = await tokenDecoded(req, res);
  const email = decoded.email;
  const forgot = decoded.forgot;
  if (forgot !== "forgot") {
    throw new AppError(httpStatus.BAD_REQUEST, "invalid token");
  }
  const token = jwt.sign({ email, verifyForgot: "verifyForgot" }, JWT_SECRET_KEY as string, {
    expiresIn: "7d",
  });
  if (!email) {
    throw new AppError(httpStatus.BAD_REQUEST, "Please provide a valid email address.");
  }
  await userService.verifyForgotPasswordOtpDB(otp, email);
  return sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "OTP verified successfully.",
    data: {
      token: token,
    },
  });
});
const resendOTP = catchAsync(async (req: Request, res: Response) => {
  const { decoded }: any = await tokenDecoded(req, res);
  const email = decoded.email;
  const token = jwt.sign({ email, forgot: "forgot" }, JWT_SECRET_KEY as string, {
    expiresIn: "7d",
  });
  if (!email) {
    throw new AppError(httpStatus.BAD_REQUEST, "Please provide a valid email address.");
  }
  await userService.resendOtpDB(email);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "A new OTP has been sent to your email.",
    data: { token },
  });
});

const resetPassword = catchAsync(async (req: Request, res: Response) => {
  const { decoded }: any = await tokenDecoded(req, res);
  const verifyForgot = decoded.verifyForgot;
  if (verifyForgot !== "verifyForgot") {
    throw new AppError(httpStatus.BAD_REQUEST, "invalid token");
  }
  const email = decoded.email;
  if (!email) {
    throw new AppError(httpStatus.BAD_REQUEST, "Please provide a valid email address.");
  }
  await userService.resetPasswordDB(req.body, email);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Password reset successfully.",
    data: null,
  });
});

const changePassword = catchAsync(async (req: Request, res: Response) => {
  const { decoded }: any = await tokenDecoded(req, res);
  const email = decoded.user.email;

  await userService.changePasswordDB(req.body, email);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "You have successfully changed the password.",
    data: null,
  });
});

const updateUser = catchAsync(async (req: Request, res: Response) => {
  const { decoded }: any = await tokenDecoded(req, res);
  const userId = decoded.user._id;
  const userRole = decoded.user.role;
  if (userRole === role.inspector) {
    req.body.inspectorName = req.body.name;
  }
  console.log(req.body);
  if (req.body.image && !req.body.image.startsWith("/images")) {
    throw new AppError(httpStatus.BAD_REQUEST, "invalid image path");
  }
  await userService.updateUserDB(req.body, userRole, userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "profile  update successfully.",
    data: null,
  });
});

const myProfile = catchAsync(async (req: Request, res: Response) => {
  const { decoded }: any = await tokenDecoded(req, res);
  const userId = decoded.user._id;
  const result = await userService.myProfileDB(userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "profile information retrieved successfully",
    data: result,
  });
});

const myInspectors = catchAsync(async (req: any, res: Response) => {
  const company_id = req.user._id;
  const results = await userService.myInspectorsDB(req.query, company_id);
  const result = results.user.map((item: IUser) => ({
    _id: item._id,
    name: item.inspectorName,
    email: item.email,
    role: item.role,
    address: item.inspectoraddress,
    inspectorTitle: item.inspectorTitle,
    createdAt: item.createdAt,
  }));
  // sendResponse(res, {
  //   statusCode: httpStatus.OK,
  //   success: true,
  //   message: "Inspectors list retrieved successfully",
  //   pagination: results.pagination,
  //   data: result,
  // });

  return res.status(200).json({
    statusCode: httpStatus.OK,
    success: true,

    message: "Inspectors list retrieved successfully",
    pagination: results.pagination,
    data: result,
    totalDdata: results.totalData,
  });
});

const deleteUser = catchAsync(async (req: any, res) => {
  const { user_id } = req.params;
  const userExists = await checkUserExists(user_id);
  const userRole = userExists.role;
  let deleted;
  let successMessage = "";

  if (userRole === role.inspector) {
    deleted = await UserModel.findByIdAndUpdate(userExists._id, { isDeleted: true }, { new: true });
    successMessage = "Inspector deleted successfully.";
  } else if (userRole === role.collaborator) {
    deleted = await CollaboratorModel.findByIdAndUpdate(
      userExists.collaborator,
      { isDeleted: true },
      { new: true },
    );
    successMessage = "Collaborator deleted successfully.";
  } else if (userRole === role.employee) {
    deleted = await EmployeeModel.findByIdAndUpdate(
      userExists.employee,
      { isDeleted: true },
      { new: true },
    );
    successMessage = "Employee deleted successfully.";
  } else if (userRole === role.company_owner) {
    deleted = await CompanyModel.findByIdAndUpdate(
      userExists.company,
      { isDeleted: true },
      { new: true },
    );
    successMessage = "Company deleted successfully.";
  } else if (userRole === role.branch) {
    deleted = await BranchModel.findByIdAndUpdate(
      userExists.branch,
      { isDeleted: true },
      { new: true },
    );
    successMessage = "Branch deleted successfully.";
  } else {
    throw new AppError(httpStatus.BAD_REQUEST, "Please provide a valid user ID.");
  }

  const user: IUser | null = await UserModel.findByIdAndUpdate(
    userExists._id,
    { isDeleted: true },
    { new: true },
  );

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: successMessage,
    data: {
      isDeleted: user?.isDeleted && deleted?.isDeleted ? true : false,
    },
  });
});

export const userController = {
  registerUser,
  loginUser,
  forgotPassword,
  verifyForgotPasswordOTP,
  resendOTP,
  resetPassword,
  changePassword,
  updateUser,
  myProfile,
  myInspectors,
  verifyOTP,
  deleteUser,
};
