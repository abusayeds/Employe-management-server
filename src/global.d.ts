/* eslint-disable @typescript-eslint/consistent-type-imports */
// src/global.d.ts

import { IUser } from "./modules/basic_modules/user/user.interface";

export {}; // 👈 This is still needed to make this file a module

declare global {
  namespace NodeJS {
    interface Global {
      io: import("socket.io").Server;
    }
  }

  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}
