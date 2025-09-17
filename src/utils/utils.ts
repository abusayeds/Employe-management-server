import httpStatus from "http-status";
import AppError from "../errors/AppError";
import { UserModel } from "../modules/basic_modules/user/user.model";



export const checkEmailFormat = async (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        throw new AppError(httpStatus.BAD_REQUEST,
            "Please provide a valid email address.",
        );
    }
}

export const checkUserExists = async (userId: string) => {
    const isExistsUser = await UserModel.findById(userId);
    if (!isExistsUser) {
        throw new AppError(httpStatus.NOT_FOUND,
            "User not found.",
        );
    }
    return isExistsUser;
}


export const checkEmailExists = async (email: string) => {
    const isExistsUser = await UserModel.findOne({
        email,
    });
    if (isExistsUser) {
        throw new AppError(httpStatus.BAD_REQUEST,
            "This email is already registered.",
        );
    }
    return isExistsUser;
}




