import type { Server as HttpServer } from "http";

import { config } from "dotenv";
import httpStatus from "http-status";
import type { JwtPayload } from "jsonwebtoken";
import jwt from "jsonwebtoken";
import type { Socket, Server as SocketIOServer } from "socket.io";
import { string } from "zod";

import { JWT_SECRET_KEY } from "../config";
import AppError from "../errors/AppError";
import type { IUser } from "../modules/basic_modules/user/user.interface";
import { UserModel } from "../modules/basic_modules/user/user.model";
let io: SocketIOServer;
declare module "socket.io" {
  interface Socket {
    user?: {
      _id: string;
      name: string;
      email: string;
      role: string;
    };
  }
}
interface ConnectedUserInformaiton {
  _id: string;
  name: string;
  email: string;
  role: string;
  socketId: string;
}
export const connectedUsers = new Map<string, ConnectedUserInformaiton>();
export const initSocketIO = async (server: HttpServer): Promise<void> => {
  console.log("Initializing Socket.IO server...");

  const { Server } = await import("socket.io");

  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
      allowedHeaders: ["my-custom-header"],
      credentials: true,
    },
  });

  console.log("Socket.IO server initialized!");
  io.use(async (socket: Socket, next: (err?: any) => void) => {
    // console.log(socket.handshake)
    const token =
      (socket.handshake.auth.token as string) ||
      (socket.handshake.headers.token as string) ||
      (socket.handshake.query.token as string);
    // console.log(token)
    if (!token) {
      return next(new AppError(httpStatus.UNAUTHORIZED, "Authentication error: Token missing"));
    }

    try {
      const userDetails = jwt.verify(token, process.env.JWT_SECRET_KEY as string) as any;
      console.log(userDetails);
      if (!userDetails) {
        return next(new Error("Authentication error: Invalid token"));
      }

      if (!userDetails.user) {
        return next(new Error("Authentication error: Invalid token"));
      }
      const user = await UserModel.findById(userDetails.user._id).select("_id name email role");
      if (!user) {
        return next(new Error("Authentication error: User not found"));
      }

      socket.user = {
        _id: user._id.toString(),
        name: user.name as string,
        email: user.email,
        role: user.role,
      };
      connectedUsers.set(user._id.toString(), {
        socketId: socket.id,
        ...socket.user,
      });
      // socket

      next();
    } catch (error) {
      console.error("Socket auth error:", error);
      return next(new Error("Authentication failed"));
    }
  });
  io.on("connection", (socket: Socket) => {
    const token = socket.handshake.query.token as string;
    const decoded = jwt.verify(token, JWT_SECRET_KEY as string) as JwtPayload;
    console.log("Socket just connected:", decoded?.user);

    // Listen for messages from the client
    socket.on("clientMessage", (message: string) => {
      console.log("Message received from client:", message);
      // Optionally, send a response back to the client
      socket.emit("serverMessage", `Server received: ${message}`);
    });
    console.log(connectedUsers);

    socket.on("disconnect", () => {
      console.log(socket.id, "just disconnected");

      for (const [key, value] of connectedUsers.entries()) {
        if (value.socketId === socket.id) {
          connectedUsers.delete(key);
          break;
        }
      }
    });
  });
};
export const getUserInfoFromSocket = (user_id: string) => {
  return connectedUsers.get(user_id);
};

export const getSocketIO = () => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized yet.");
  }
  return io;
};
