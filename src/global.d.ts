/* eslint-disable @typescript-eslint/consistent-type-imports */
// src/global.d.ts

export {}; // 👈 This is still needed to make this file a module

declare global {
  namespace NodeJS {
    interface Global {
      io: import("socket.io").Server;
    }
  }

  namespace Express {
    interface Request {
      user?: import("./modules/basic_modules/user/user.interface").IUser;
    }
  }
}
