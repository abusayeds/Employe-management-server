import type { Request, Response, NextFunction } from "express";
import type { ZodSchema } from "zod";

export const validateRequest =
  (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.errors.map((err) => ({
        path: err.path.join("."),
        message: err.message,
      }));
      return res.status(400).json({ success: false, errors });
    }

    req.body = result.data; // ✅ use parsed and typed data
    next();
  };
