import { validateRequestBody } from "@/middlewares";
import { Router } from "express";
import { createRoomSchema, getMessagesSchema, roomIdSchema } from "./validation";
import { create, getMessages, getRooms, joinRoom } from "./controller";
import { validatePathParam, validateQueryParams } from "@/middlewares/validationMiddleware";

const router = Router();

router.post(
  "/room/create",
  validateRequestBody(createRoomSchema),
  create,
);

router.post(
  "/room/join/:roomId",
  validatePathParam(roomIdSchema),
  joinRoom
);

router.get(
  "/room",
  getRooms
);

router.get(
  "/rooms/:roomId/messages",
  validatePathParam(roomIdSchema),
  validateQueryParams(getMessagesSchema),
  getMessages
)

export { router as chatRouter };