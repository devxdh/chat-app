import type { RequestHandler } from "express";
import * as z from "zod";

export const validateRequestBody = (schema: z.ZodSchema): RequestHandler => {
  return async (req, res, next) => {
    const result = await schema.safeParseAsync(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        details: z.flattenError(result.error).fieldErrors
      });
    }

    req.body = result.data;
    next();
  }
}

export const validatePathParam = (schema: z.ZodSchema): RequestHandler => {
  return async (req, res, next) => {
    const result = await schema.safeParseAsync(req.params);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        details: z.flattenError(result.error).fieldErrors
      });
    }

    req.params = result.data as unknown as typeof req.params;
    next();
  }
}