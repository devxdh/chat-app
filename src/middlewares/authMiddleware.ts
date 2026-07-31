import type { RequestHandler } from "express";
import { AppError } from "@/errors";
import { verifyJWT } from "@/utils/jwt";

export const authMiddleware: RequestHandler = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (
    !authHeader ||
    !authHeader.startsWith("Bearer ") ||
    !authHeader.split(" ")[1]
  ) {
    return next(new AppError("Authorization token missing or malformed", 401));
  }

  const token = authHeader.split(" ")[1]!;
  const payload = verifyJWT(token);

  req.user = payload;
  return next();
}