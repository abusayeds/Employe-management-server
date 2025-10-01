import type { Request } from "express";

import AppError from "../errors/AppError";

const notFound = (req: Request) => {
  throw new AppError(404, `Route Not Found for ${req.originalUrl}`);
};

export default notFound;
