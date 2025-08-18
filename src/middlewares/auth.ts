/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import jwt from "jsonwebtoken";
import AppError from "../errors/AppError";
import { UserModel } from "../modules/basic_modules/user/user.model";
import { TRole } from "../utils/role";

interface AuthRequest extends Request {
  user?: jwt.JwtPayload | string;
}


export const authMiddleware = (...requiredRoles: TRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError(httpStatus.BAD_REQUEST,
        "No token provided or invalid format.",
      );
    }
    const token = authHeader.split(" ")[1];
    try {
      const decoded: any = jwt.verify(token, process.env.JWT_SECRET_KEY as string);
      const user = UserModel.findById(decoded.user._id).select("-password -isVerify");
      if (!user) {
        throw new AppError(httpStatus.UNAUTHORIZED,
          "User not found or unauthorized.",
        );
      }
      const role = decoded.user.role
      if (requiredRoles && !requiredRoles.includes(role)) {
        throw new AppError(httpStatus.UNAUTHORIZED,
          `You are not authorized to access this route.`,
        );
        // USer Verify --> IF user exist in database --> Request user on decoded token

      }
      req.user = decoded.user;
      next();
    } catch (error) {
      throw new AppError(400,
        `Invalid token!`,
      );
    }
  };
};





// import { Request, Response, NextFunction } from "express";
// import jwt from "jsonwebtoken";

// // Extend the Express Request type to include the user property
// interface AuthRequest extends Request {
//   user?: jwt.JwtPayload | string;
// }

// type Role = "admin" | "user";

// export const authMiddleware = (role?: Role) => {
//   return (req: AuthRequest, res: Response, next: NextFunction) => {
//     const token = req.headers.authorization?.split(" ")[1];
//     if (!token) {
//       return res
//         .status(401)
//         .json({ success: false, message: "Access denied. No token provided." });
//     }

//     try {
//       const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY as string);
//       req.user = decoded; // Attach user data to request object

//       // Check if the user is admin
//       if (role && (req.user as jwt.JwtPayload)?.role === "admin") {
//         return next();
//       }
//       // Check if the user has the required role
//       if (role && (req.user as jwt.JwtPayload).role !== role) {
//         return res.status(403).json({
//           success: false,
//           message: "You are not authorized",
//         });
//       }
//       next();
//     } catch (error) {
//       res.status(400).json({ success: false, message: "Invalid token!" });
//     }
//   };
// };



