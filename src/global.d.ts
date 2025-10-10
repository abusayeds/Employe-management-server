// global.d.ts
import type { Server as SocketIo } from "socket.io";

import type { IUser } from "./modules/basic_modules/user/user.interface";

declare global {
  namespace NodeJS {
    interface Global {
      io: SocketIo;
    }
  }
  namespace Express {
    interface Request {
      user?: IUser; // 👈 add the user property to the Express Request type
    }
  }
}
