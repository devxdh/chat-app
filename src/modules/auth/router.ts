import { Router } from "express";
import { validateRequestBody } from "@/middlewares/validator";
import { register } from "./controller";
import { registerSchema } from "./validation";

const router = Router();

router.post("/register", validateRequestBody(registerSchema), register)

export { router as authRouter }