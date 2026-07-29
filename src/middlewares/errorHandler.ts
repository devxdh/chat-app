import { AppError } from "@/errors";
import { type ErrorRequestHandler } from "express";

export const errorHandler = (): ErrorRequestHandler => {
  return async (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error"

    if (err instanceof AppError) {
      statusCode = err.statusCode;
      message = err.message;
    } else {
      console.error("System Error: ", err);
    }

    res.status(statusCode).json({
      status: statusCode >= 500 ? 'fail' : 'error',
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });

  }
}