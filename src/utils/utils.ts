import httpStatus from "http-status";

import AppError from "../errors/AppError";
import type { IUser } from "../modules/basic_modules/user/user.interface";
import { UserModel } from "../modules/basic_modules/user/user.model";

export const checkEmailFormat = (email: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new AppError(httpStatus.BAD_REQUEST, "Please provide a valid email address.");
  }
};

export const checkUserExists = async (userId: string) => {
  const isExistsUser: IUser | null = await UserModel.findById(userId);
  if (isExistsUser?.isDeleted === true) {
    throw new AppError(httpStatus.BAD_REQUEST, "User alredy deleted ");
  }
  if (!isExistsUser) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found.");
  }
  return isExistsUser;
};

export const checkEmailExists = async (email: string) => {
  const isExistsUser = await UserModel.findOne({
    email,
  });
  if (isExistsUser) {
    throw new AppError(httpStatus.BAD_REQUEST, "This email is already registered.");
  }
  return isExistsUser;
};

export function calculatePagination({
  totalData,
  currentPage,
  limit,
}: {
  totalData: number;
  currentPage: number;
  limit: number;
}): {
  totalPage: number;
  currentPage: number;
  prevPage: number;
  nextPage: number;
  totalData: number;
} {
  const totalPage = Math.ceil(totalData / limit) || 1;
  const prevPage = currentPage - 1 > 0 ? currentPage - 1 : 1;
  const nextPage = currentPage + 1 <= totalPage ? currentPage + 1 : 1;
  return {
    totalPage,
    currentPage,
    prevPage,
    nextPage,
    totalData,
  };
}
