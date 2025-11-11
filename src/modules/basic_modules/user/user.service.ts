/* eslint-disable @typescript-eslint/no-explicit-any */
import bcrypt from "bcrypt";
import httpStatus from "http-status";
import jwt from "jsonwebtoken";

import queryBuilder from "../../../builder/queryBuilder";
import { JWT_SECRET_KEY } from "../../../config";
import AppError from "../../../errors/AppError";
import BranchModel from "../../make_modules/branch/branch.model";
import { CollaboratorModel } from "../../make_modules/collaborator/collaborator.model";
import { CompanyModel } from "../../make_modules/company/company.model";
import { EmployeeModel } from "../../make_modules/employee/employee.model";
import { QuoteModel } from "../../make_modules/quotes/quotes.model";
import { role } from "./../../../utils/role";
import { sendEmail } from "./sendEmail";
import { inspectorSearchField } from "./user.constant";
import type { IUser } from "./user.interface";
import { OTPModel, UserModel } from "./user.model";

export const generateToken = (payload: any): string => {
  return jwt.sign(payload, JWT_SECRET_KEY as string, { expiresIn: "30d" });
};
export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, 12);
};
export const getStoredOTP = async (email: string): Promise<string | null> => {
  const otpRecord = await OTPModel.findOne({ email });
  return otpRecord ? otpRecord.otp : null;
};
export const generateOTP = (): string => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  return otp;
};

export const findUserById = async (id: string): Promise<IUser | null> => {
  return UserModel.findById(id);
};
export const saveOTP = async (email: string, otp: string): Promise<void> => {
  await OTPModel.findOneAndUpdate(
    { email },
    { otp, expiresAt: new Date(Date.now() + 10 * 60 * 1000) },
    { upsert: true, new: true },
  );
};

const createUserDB = async (payload: IUser) => {
  console.log(payload);
  const createUser = await UserModel.create(payload);
  const userObj = createUser.toObject ? createUser.toObject() : createUser;
  delete userObj.password;
  return userObj;
};

const verifyOtpDB = async (email: string) => {
  const user = await UserModel.findOne({ email: email });
  if (user.is_email_verified) {
    throw new AppError(httpStatus.BAD_REQUEST, "Alredy verified");
  }
  const result = await UserModel.findOneAndUpdate(
    { email: email },
    { is_email_verified: true },
    { new: true, upsert: true },
  );
  return {
    _id: result._id,
    email: result.emaild,
  };
};

const loginDB = async (email: string, password: string) => {
  const user = await UserModel.findOne({ email })
    .select("+password +is_email_verified")
    .populate("employee");
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "This account does not exist.");
  }
  if (user.isDeleted) {
    throw new AppError(httpStatus.NOT_FOUND, "your account is deleted by admin.");
  }
  const isPasswordValid = await bcrypt.compare(password, user.password as string);

  if (!isPasswordValid) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Wrong password!");
  }

  const userSafe = { ...(user.toObject ? user.toObject() : user) };
  delete userSafe.password;
  delete userSafe.is_email_verified;

  return userSafe;
};

const forgotPasswordDB = async (email: string) => {
  const user = await UserModel.findOne({ email: email });
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "This account does not exist.");
  }
  const otp = generateOTP();
  await saveOTP(email, otp);
  await sendEmail(otp, email);
  return otp;
};
const verifyForgotPasswordOtpDB = async (otp: string, email: string) => {
  const otpRecord = await OTPModel.findOne({ email });
  if (!otpRecord) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found!");
  }

  const currentTime = new Date();
  if (otpRecord.expiresAt < currentTime) {
    throw new AppError(httpStatus.BAD_REQUEST, "OTP has expired");
  }

  if (otpRecord.otp !== otp) {
    throw new AppError(httpStatus.BAD_REQUEST, "Wrong OTP");
  }
};

const resendOtpDB = async (email: string) => {
  const newOTP = generateOTP();
  await saveOTP(email, newOTP);
  await sendEmail(newOTP, email);
};

const resetPasswordDB = async (payload: any, email: string) => {
  const user = await UserModel.findOne({ email });
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found.");
  }
  if (payload.confirmPassword !== payload.password) {
    throw new AppError(httpStatus.BAD_REQUEST, "Passwords do not match");
  }
  await UserModel.findOneAndUpdate({ email: email }, payload, { new: true });
};

const changePasswordDB = async (payload: any, email: string) => {
  const { oldPassword, newPassword, confirmPassword } = payload;
  if (!oldPassword || !newPassword || !confirmPassword) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Please provide oldPassword, newPassword, and confirmPassword.",
    );
  }
  const user = await UserModel.findOne({ email }).select("+password");
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found.");
  }
  const isMatch = await bcrypt.compare(oldPassword, user.password as string);
  if (!isMatch) {
    throw new AppError(httpStatus.BAD_REQUEST, "Old password is incorrect.");
  }

  if (newPassword !== confirmPassword) {
    throw new AppError(httpStatus.BAD_REQUEST, "New password and confirm password do not match.");
  }
  //  const userInfo = await UserModel.findOneAndUpdate({ email: email }, { password: newPassword }, { new: true });
  user.password = newPassword;
  console.log(user);
  await user.save();
};

const updateUserDB = async (payload: any, userRole: string, userId: string) => {
  const userExists: IUser | null = await findUserById(userId);
  if (!userExists) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found.");
  }
  let update;
  let successMessage = "";
  if (userRole === role.inspector) {
    update = await UserModel.findByIdAndUpdate(userExists._id, { ...payload }, { new: true });
    successMessage = "Inspector update successfully.";
  } else if (userRole === role.collaborator) {
    await UserModel.findByIdAndUpdate(userExists._id, { ...payload }, { new: true });
    update = await CollaboratorModel.findByIdAndUpdate(
      userExists.collaborator,
      { ...payload },
      { new: true },
    );
    successMessage = "Collaborator update successfully.";
  } else if (userRole === role.employee) {
    await UserModel.findByIdAndUpdate(userExists._id, { ...payload }, { new: true });
    update = await EmployeeModel.findByIdAndUpdate(
      userExists.employee,
      { ...payload },
      { new: true },
    );
    successMessage = "Employee update successfully.";
  } else if (userRole === role.company_owner) {
    await UserModel.findByIdAndUpdate(userExists._id, { ...payload }, { new: true });
    update = await CompanyModel.findByIdAndUpdate(
      userExists.company,
      { ...payload },
      { new: true },
    );
    successMessage = "Company update successfully.";
  } else if (userRole === role.branch) {
    await UserModel.findByIdAndUpdate(userExists._id, { ...payload }, { new: true });
    update = await BranchModel.findByIdAndUpdate(userExists.branch, { ...payload }, { new: true });
    successMessage = "Branch update successfully.";
  } else {
    console.log(payload);
    update = await UserModel.findByIdAndUpdate(
      userExists._id,
      { ...payload },
      { new: true, runValidators: true },
    );
    successMessage = "Admin update successfully.";
    // throw new AppError(httpStatus.BAD_REQUEST, "Please provide a valid user ID.");
  }
  // await UserModel.findByIdAndUpdate(userExists._id, { ...payload }, { new: true });

  const { employee, collaborator, company, branch, ...userWithoutCandidateInfo } =
    update.toObject();
  const flattenedUser = {
    ...userWithoutCandidateInfo,
    ...employee,
    ...collaborator,
    ...company,
    ...branch,
  };

  if (flattenedUser.role === role.inspector) {
    const transformedData = {
      ...flattenedUser,
      name: flattenedUser.inspectorName,
    };
    delete transformedData.inspectorName;
    return {
      flattenedUser,
      successMessage,
    };
  } else {
    return {
      flattenedUser,
      successMessage,
    };
  }
};

const myProfileDB = async (userId: string) => {
  const user = await UserModel.findById(userId, { isDeleted: false })
    .select(" -password -is_email_verified -__v -updatedAt -createdAt ")
    .populate({ path: "employee", select: "-__v -user_id -updatedAt -createdAt " })
    .populate({ path: "collaborator", select: "-__v -user_id -updatedAt -createdAt " })
    .populate({ path: "company", select: "-__v -user_id -updatedAt -createdAt " })
    .populate({ path: "branch", select: "-__v -user_id -updatedAt -createdAt " });
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found.");
  }
  // console.log(user)
  const { employee, collaborator, company, branch, ...userWithoutCandidateInfo } = user.toObject();
  const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const currentDay = daysOfWeek[new Date().getDay()];

  const quote = await QuoteModel.findOne({ day: currentDay, diseble: false });

  if (!quote) {
    throw new Error("No active quote found for today.");
  }
  const flattenedUser = {
    ...userWithoutCandidateInfo,
    ...employee,
    ...collaborator,
    ...company,
    ...branch,
    quote
  };

  console.log(flattenedUser);
  if (flattenedUser.role === role.inspector) {
    const transformedData = {
      ...flattenedUser,
      name: flattenedUser.inspectorName,
    };
    flattenedUser._id = user._id;
    delete transformedData.inspectorName;
    return transformedData;
  } else {
    flattenedUser._id = user._id;
    return flattenedUser;
  }
};
const myInspectorsDB = async (query: Record<string, unknown>, company_id: string) => {
  // console.log(query);
  const userQuery = new queryBuilder(
    UserModel.find({ role: role.inspector, company_id: company_id, isDeleted: false }).select(
      "-password -is_email_verified",
    ),
    // .populate("company_id"),,
    query,
  )
    .search(inspectorSearchField)
    .sort();
  // console.log("usr===========> ", userQuery);

  const { totalData } = await userQuery.paginate(UserModel.find({ role: role.inspector, company_id: company_id, isDeleted: false }).select(
    "-password -is_email_verified",
  ),
  );

  const currentPage = Number(query?.page) || 1;
  const limit = Number(query.limit) || 10;
  const totalInspactorData = await userQuery.modelQuery.exec();


  const pagination = userQuery.calculatePagination({
    totalData,
    currentPage,
    limit,
  });
  // const page = Number(query?.page) || 1;
  // const limit = Number(query?.limit) || 10;
  // const skip = (page - 1) * limit;
  //  const totalInspactorData = await UserModel.find({ role: role.inspector, company_id: company_id, isDeleted: false, }).skip(((Number(query.page) || 1) - 1) * (Number(query.limit) || 10))
  //   .limit(Number(query.limit) || 10)
  //   .sort({ createdAt: -1 });
  // const documents = await UserModel.countDocuments({ role: role.inspector, company_id: company_id, isDeleted: false, });
  // const currentPage = Number(query?.page) || 1;
  // const limit = Number(query.limit) || 10;
  // const pagination = calculatePagination({
  //   totalData: documents,
  //   currentPage,
  //   limit,
  // });
  // console.log(totalInspactorData);

  return { pagination, totalInspactorData, totalData: totalData };
};

export const userService = {
  createUserDB,
  verifyOtpDB,
  loginDB,
  forgotPasswordDB,
  verifyForgotPasswordOtpDB,
  resendOtpDB,
  resetPasswordDB,
  changePasswordDB,
  updateUserDB,
  myProfileDB,
  myInspectorsDB,
};
