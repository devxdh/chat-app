import { type ErrorRequestHandler } from "express";
import { AppError } from "@/errors";

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  const isAppError = err instanceof AppError;

  const statusCode = isAppError ? err.statusCode : (err.statusCode || 500);
  const message = isAppError
    ? err.message
    : (process.env.NODE_ENV === 'development' ? err.message : "Internal Server Error");

  if (!isAppError) {
    console.error("[CRITICAL SYSTEM ERROR]", err);
  }

  res.status(statusCode).json({
    status: statusCode >= 500 ? 'error' : 'fail',
    message,
    ...(isAppError && err.details ? { details: err.details } : {}),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};