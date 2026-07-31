import type { RequestHandler } from "express";
import * as z from "zod";

export const validateRequestBody = (schema: z.ZodSchema): RequestHandler => {
  return async (req, res, next) => {
    const result = await schema.safeParseAsync(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        details: result.error.format()
      })
    }

    req.body = result.data;
    next();
  }
}