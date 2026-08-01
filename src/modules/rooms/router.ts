import { validateRequestBody } from "@/middlewares";
import { Router } from "express";
import { createRoomSchema } from "./validation";
import { create } from "./controller";

const router = Router();

router.post(
  "/create",
  validateRequestBody(createRoomSchema),
  create,
)

export { router as roomRouter };