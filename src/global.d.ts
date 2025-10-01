// global.d.ts
import type { Server as SocketIo } from "socket.io";

declare global {
  namespace NodeJS {
    interface Global {
      io: SocketIo;
    }
  }
}
