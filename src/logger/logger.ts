import path from "path";

import { blue, green, magenta, red, yellow, yellowBright } from "colorette";
import type { NextFunction, Request, Response } from "express";
import { createLogger, format, transports } from "winston";
import winston from "winston/lib/winston/config";
import DailyRotateFile from "winston-daily-rotate-file";

export const logger = createLogger({
  level: "info",
  format: format.combine(
    format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    format.errors({ stack: true }),
    format.splat(),
    format.json(),
  ),
  transports: [
    // Write all logs with level `error` and below to `error.log`
    new DailyRotateFile({
      filename: path.join("logs", "error-%DATE%.log"),
      datePattern: "YYYY-MM-DD",
      level: "error",
    }),
    // Write all logs with level `info` and below to `combined.log`
    new DailyRotateFile({
      filename: path.join("logs", "combined-%DATE%.log"),
      datePattern: "YYYY-MM-DD",
    }),
    // Write logs to the console
    new transports.Console({
      format: format.combine(format.colorize(), format.simple()),
    }),
  ],
});

// Middleware to log requests and responses
export const logHttpRequests = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  res.on("finish", () => {
    const colorizeByStatusCode = (statusCode: number) => {
      if (statusCode >= 200 && statusCode < 300) {
        return green(statusCode.toString()); // Successful responses
      } else if (statusCode >= 400 && statusCode < 500) {
        return red(statusCode.toString()); // Client errors
      } else if (statusCode >= 500) {
        return yellow(statusCode.toString()); // Server errors
      }
      return blue(statusCode.toString()); // Default color
    };
    const colorizeByStatusUrl = (method: string) => {
      if (method === "GET") {
        return green(method); // Successful responses
      } else if (method === "POST") {
        return blue(method); // Client errors
      } else if (method === "PATCH") {
        return yellow(method); // Server errors
      } else if (method === "PUT") {
        return yellowBright(method); // Server errors
      }
      return red(method); // Default color
    };
    //  console.log(req)

    // console.log(
    //   ` Incoming Request ${colorizeByStatusUrl(req.method)} ${colorizeByStatusCode(res.statusCode)} ${magenta(req.originalUrl)} ${yellowBright(`${Date.now() - startTime} ms`)}`,
    // );
    logger.info({
      message: ` Incoming Request ${req.method} ${res.statusCode} ${req.originalUrl} ${`${Date.now() - startTime} ms`} `,

      size: res.get("Content-Length") || 0,
    });
  });
  logger.info(`Request body : ${JSON.stringify(req.body)}`);
  logger.info(
    `Request  Params : ${JSON.stringify(req.params)} Queries : ${JSON.stringify(req.query)}`,
  );
  logger.info(`Request User : ${req.user}`);

  next();
};
