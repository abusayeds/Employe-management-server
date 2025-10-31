import type { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import jwt from "jsonwebtoken";

import AppError from "../errors/AppError";
import type { IUser } from "../modules/basic_modules/user/user.interface";
import { UserModel } from "../modules/basic_modules/user/user.model";
import type { TRole } from "../utils/role";

export const authMiddleware = (...requiredRoles: TRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(new AppError(httpStatus.BAD_REQUEST, "No token provided or invalid format."));
    }

    const token = authHeader.split(" ")[1];
    console.log(token);
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY as string) as {
        user: { _id: string; role: TRole };
      };

      const user: IUser = await UserModel.findById(decoded.user._id)
        .select("-password -isVerify")
        .populate([
          {
            path: "company",
          },
          {
            path: "employee",
          },
          {
            path: "collaborator",
          },
          {
            path: "branch",
          },
        ]);
      // console.log(user);
      if (!user) {
        return next(new AppError(httpStatus.UNAUTHORIZED, "User not found or unauthorized."));
      }
      if (requiredRoles.length && !requiredRoles.includes(user.role)) {
        return next(new AppError(httpStatus.FORBIDDEN, "You are not authorized."));
      }
      req.user = user; // Now it's typed correctly
      console.log("issue");
      // console.log("user", user);
      next();
    } catch (err) {
      console.log(err);
      return next(new AppError(httpStatus.UNAUTHORIZED, "Invalid token!"));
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
