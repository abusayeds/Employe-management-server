import type { Server as HttpServer } from "http";

import type { JwtPayload } from "jsonwebtoken";
import jwt from "jsonwebtoken";
import type { Socket, Server as SocketIOServer } from "socket.io";

import { JWT_SECRET_KEY } from "../config";
let io: SocketIOServer;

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

    socket.on("disconnect", () => {
      console.log(socket.id, "just disconnected");
    });
  });
};

export const getSocketIO = () => io;
