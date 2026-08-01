import { Router } from "express";
import { validateRequestBody } from "@/middlewares/validationMiddleware";
import { register, login } from "./controller";
import { registerSchema, loginSchema } from "./validation";

const router = Router();

router.post(
  "/register",
  validateRequestBody(registerSchema),
  register
)

router.post(
  "/login",
  validateRequestBody(loginSchema),
  login
);

export { router as authRouter }