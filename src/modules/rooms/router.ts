import { validateRequestBody } from "@/middlewares";
import { Router } from "express";
import { createRoomSchema, roomIdSchema } from "./validation";
import { create, getRooms, joinRoom } from "./controller";
import { validatePathParam } from "@/middlewares/validationMiddleware";

const router = Router();

router.post(
  "/create",
  validateRequestBody(createRoomSchema),
  create,
);

router.post(
  "/join/:roomId",
  validatePathParam(roomIdSchema),
  joinRoom
);

router.get(
  "/my-rooms",
  getRooms
);

export { router as roomRouter };