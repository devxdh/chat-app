import jwt, { type SignOptions } from "jsonwebtoken";
import { AppError } from "@/errors";
import { ENV } from "@/config";

export interface UserTokenPayload {
  userId: string;
  username: string;
}

export const signJWT = (payload: UserTokenPayload): string => {
  return jwt.sign(
    payload,
    ENV.JWT_SECRET,
    { expiresIn: (ENV.JWT_EXPIRY) as SignOptions["expiresIn"] }
  );
}

export const verifyJWT = (token: string): UserTokenPayload => {
  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET) as UserTokenPayload;
    return decoded;
  } catch (err) {
    throw new AppError("Invalid or expired token", 401);
  }
}