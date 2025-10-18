/* eslint-disable @typescript-eslint/no-explicit-any */
// Import the 'express' module
import cookieParser from "cookie-parser";
import cors from "cors";
import type { Application, NextFunction, Request, Response } from "express";
import express from "express";

import { logger, logHttpRequests } from "./logger/logger";
import globalErrorHandler from "./middlewares/globalErrorHandler";
import notFound from "./middlewares/notFound";
import { paymentController, stripe } from "./modules/basic_modules/payment/payment.controller";
import router from "./routes";

const app: Application = express();
app.use("/stripe/webhook", express.raw({ type: "application/json" }), paymentController.webhook);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);
app.use(express.static("public"));
app.use(logHttpRequests);
// app.use((req: Request, res: Response, next: NextFunction) => {
//   logger.info(`Incoming request: ${req.method} ${req.url}`);
//   next();
// });
app.use(router);

// Set the port number for the server

// Define a route for the root path ('/')
app.get("/", (req: Request, res: Response) => {
  logger.info("Root endpoint hit");
  const template = `<h1 style="text-align:center">Hello</h1>
    <h2 style="text-align:center">Welcome to the dilem Server </h2>
    `;
  res.status(200).send(template);
});
app.get("/paymentSuccess", (req: Request, res: Response) => {
  const template = `
    <div style="text-align:center; padding: 20px; border-radius: 10px; width: 300px; margin: 50px auto; background-color: #e9f7ef;">
      <div style="background-color: #34c759; padding: 20px; border-radius: 50%; width: 60px; height: 60px; margin: 0 auto; color: white; font-size: 30px; display: flex; align-items: center; justify-content: center;">
        ✓
      </div>
      <h2 style="color: #34c759; font-size: 24px;">Yeah!</h2>
      <p style="color: #666; font-size: 16px;">Payment Successful.</p>
      <button style="background-color: #34c759; border: none; padding: 10px 20px; color: white; font-size: 16px; cursor: pointer; border-radius: 5px;" onclick="window.location.href='/';">Done</button>
    </div>
  `;
  res.status(200).send(template);
});

app.get("/payment-cancel", (req: Request, res: Response) => {
  const template = `
    <div style="text-align:center; padding: 20px; border-radius: 10px; width: 300px; margin: 50px auto; background-color: #fce4e4;">
      <div style="background-color: #ff3b30; padding: 20px; border-radius: 50%; width: 60px; height: 60px; margin: 0 auto; color: white; font-size: 30px; display: flex; align-items: center; justify-content: center;">
        ✖
      </div>
      <h2 style="color: #ff3b30; font-size: 24px;">Oh no!</h2>
      <p style="color: #666; font-size: 16px;">Something went wrong.</p>
      <button style="background-color: #ff3b30; border: none; padding: 10px 20px; color: white; font-size: 16px; cursor: pointer; border-radius: 5px;" onclick="window.location.href='/';">Try Again</button>
    </div>
  `;
  res.status(200).send(template);
});

app.all("*", notFound);
app.use(globalErrorHandler);

// Log errors
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  logger.error(`Error occurred: ${err.message}`, { stack: err.stack });
  next(err);
});

export default app;
