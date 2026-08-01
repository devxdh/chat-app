import { sql } from "@/database";
import type { CreateRoomType } from "./validation";
import { AppError } from "@/errors";

export const createRoomService = async (
  input: CreateRoomType,
  creatorId: string
) => {
  return await sql.begin(async (tx) => {
    let room;

    if (input.type === "DIRECT") {
      if (input.targetUserId === creatorId) {
        throw new AppError("Cannot create a direct message with yourself", 400);
      }

      [room] = await tx`
        INSERT INTO rooms (type, creator_id)
        VALUES (${input.type}, ${creatorId})
        RETURNING id, type, creator_id, created_at
      `;
    } else {
      [room] = await tx`
        INSERT INTO rooms (type, name, creator_id)
        VALUES (${input.type}, ${input.name!}, ${creatorId})
        RETURNING id, type, name, creator_id, created_at
      `;
    }

    if (!room) {
      throw new AppError("Failed to create chat room", 500);
    }

    await tx`
      INSERT INTO room_members (room_id, user_id, role)
      VALUES (${room.id}, ${creatorId}, 'ADMIN')
    `;

    if (input.type === "DIRECT" && input.targetUserId) {
      const [targetUser] = await tx`
        SELECT id FROM users WHERE id = ${input.targetUserId}
      `;

      if (!targetUser) {
        throw new AppError("Target user for direct message does not exist", 404);
      }

      await tx`
        INSERT INTO room_members (room_id, user_id, role)
        VALUES (${room.id}, ${input.targetUserId}, 'MEMBER')
      `;
    }

    return room;
  });
};