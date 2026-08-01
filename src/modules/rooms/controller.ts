import type { RequestHandler } from "express";
import { createRoomService } from "./service";
import { AppError } from "@/errors";

const create: RequestHandler = async (req, res, next) => {
  try {
    const creatorId = req.user?.userId;
    if (!creatorId) {
      throw new AppError("Unauthorized context", 401);
    }

    const data = await createRoomService(req.body, creatorId)

    return res.status(201).json({
      status: "success",
      message: "Room created successfully!",
      data,
    })
  } catch (err) {
    next(err);
  }
}

export { create }