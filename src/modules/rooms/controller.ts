import type { RequestHandler } from "express";
import { createRoomService, getRoomsService, joinRoomService } from "./service";
import { AppError } from "@/errors";
import type { RoomIdParam } from "./validation";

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

const joinRoom: RequestHandler<RoomIdParam> = async (req, res, next) => {
  try {
    const userId = req.user?.userId!;
    const { roomId } = req.params;

    const data = await joinRoomService(roomId, userId);

    return res.status(200).json({
      status: "success",
      message: "user joined room successfully",
      data
    })
  } catch (err) {
    next(err);
  }
}

const getRooms: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.userId!;
    const data = await getRoomsService(userId);

    return res.status(200).json({
      status: "success",
      message: "Rooms fetched successfully",
      data
    });
  } catch (err) {
    next(err);
  }
}

export { create, getRooms, joinRoom };