import { AppError } from "@/errors";
import type { RequestHandler } from "express";
import * as z from "zod";

function returnErr(zodError: z.ZodError) {
  return new AppError(
    "Validation failed",
    400,
    z.flattenError(zodError).fieldErrors
  )
}

export const validateRequestBody = (schema: z.ZodSchema): RequestHandler => {
  return async (req, res, next) => {
    try {
      const result = await schema.safeParseAsync(req.body);

      if (!result.success) {
        return next(returnErr(result.error))
      }

      req.body = result.data;
      next();
    } catch (err) {
      next(err);
    }
  }
}

export const validatePathParam = (schema: z.ZodSchema): RequestHandler => {
  return async (req, res, next) => {
    try {
      const result = await schema.safeParseAsync(req.params);

      if (!result.success) {
        return next(returnErr(result.error));
      }

      Object.assign(req.params, result.data);
      next();
    } catch (err) {
      next(err);
    }
  }
}

export const validateQueryParams = (schema: z.ZodSchema): RequestHandler => {
  return async (req, res, next) => {
    try {
      const result = await schema.safeParseAsync(req.query);

      if (!result.success) {
        return next(returnErr(result.error));
      }

      Object.assign(req.query, result.data);
      next();
    } catch (err) {
      next(err);
    }
  }
}