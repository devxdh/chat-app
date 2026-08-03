import { sql } from "@/database";
import type { CreateRoomType, GetMessagesType } from "./validation";
import { AppError, isPostgresError } from "@/errors";

const createRoomService = async (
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

const joinRoomService = async (roomId: string, userId: string) => {
  try {
    const [room] = await sql`
      SELECT id, type FROM rooms WHERE id = ${roomId}
    `;

    if (!room) {
      throw new AppError(`Room with ID#${roomId} does not exist`, 404);
    }

    if (room.type === "DIRECT") {
      throw new AppError("Cannot manually join a DIRECT message room", 400);
    }

    const [member] = await sql`
      INSERT INTO room_members (room_id, user_id, role)
      VALUES (${roomId}, ${userId}, 'MEMBER')
      RETURNING room_id, user_id, role, joined_at
    `

    return member;
  } catch (err) {
    if (isPostgresError(err) && err.code === "23505") {
      throw new AppError("You are already a member of this room", 409);
    }
    throw err;
  }
};

const getRoomsService = async (userId: string) => {
  try {
    const rooms = await sql`
      SELECT
        r.id,
        r.type,
        r.name,
        r.creator_id,
        r.created_at,
        rm.role,
        rm.joined_at
      FROM rooms r
      INNER JOIN room_members rm
        ON r.id = rm.room_id
      WHERE rm.user_id = ${userId}
      ORDER BY rm.joined_at DESC
    `;

    return rooms;
  } catch (err) {
    throw err;
  }
};

const getMessagesService = async (
  roomId: string,
  userId: string,
  params: GetMessagesType
) => {
  try {
    const [membership] = await sql`
      SELECT room_id FROM room_members 
      WHERE room_id = ${roomId} AND user_id = ${userId}
    `;

    if (!membership) {
      throw new AppError("You are not a member of this room", 403);
    }

    const offset = (params.page - 1) * params.limit;

    const messages = await sql`
      SELECT 
        m.id,
        m.room_id,
        m.sender_id,
        u.username AS sender_username,
        m.content,
        m.message_type,
        m.created_at
      FROM messages m
      INNER JOIN users u ON m.sender_id = u.id
      WHERE m.room_id = ${roomId}
      ORDER BY m.created_at DESC
      LIMIT ${params.limit}
      OFFSET ${offset}
    `;

    return messages;
  } catch (err) {
    throw err;
  }
}

export { createRoomService, getRoomsService, joinRoomService, getMessagesService }