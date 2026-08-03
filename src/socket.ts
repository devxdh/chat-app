import type { Server as HttpServer } from "http";
import { WebSocket, WebSocketServer } from "ws";
import { verifyJWT } from "./utils/jwt";
import { redis, redisSub } from "./database/redis";
import { wsMessageSchema } from "./modules/chat/validation";
import { z } from "zod";
import { sql } from "./database";

export interface AuthenticatedSocket extends WebSocket {
  userId?: string;
  username?: string;
}

export const initWebSocket = (server: HttpServer) => {
  const wss = new WebSocketServer({ noServer: true });

  const roomSocketMap = new Map<string, Set<AuthenticatedSocket>>();

  server.on("upgrade", (request, socket, head) => {
    try {
      const parsedUrl = new URL(
        request.url || "",
        `http://${request.headers.host || "localhost"}`
      );

      const pathname = parsedUrl.pathname;

      if (pathname !== "/ws") {
        socket.destroy();
        return;
      }

      const token = parsedUrl.searchParams.get("token");
      if (!token) {
        socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
        socket.destroy();
        return;
      }

      const payload = verifyJWT(token);

      wss.handleUpgrade(request, socket, head, (ws) => {
        const client = ws as AuthenticatedSocket;
        client.userId = payload.userId;
        client.username = payload.username;

        wss.emit("connection", client, request);
      });
    } catch (err) {
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
    }
  });

  redisSub.on("message", (channel, rawMessage) => {
    const roomId = channel.replace("chat:room:", "");
    const socketsInRoom = roomSocketMap.get(roomId);

    if (socketsInRoom) {
      for (const client of socketsInRoom) {
        if (client.readyState === WebSocket.OPEN) {
          client.send(rawMessage);
        }
      }
    }
  });

  wss.on("connection", async (ws: AuthenticatedSocket) => {
    console.log(`[WS] Client Connected! User ID: ${ws.userId}`);

    try {
      const userRooms = await sql`
        SELECT room_id FROM room_members WHERE user_id = ${ws.userId!}
      `;

      for (const { room_id } of userRooms) {
        if (!roomSocketMap.has(room_id)) {
          roomSocketMap.set(room_id, new Set());
          await redisSub.subscribe(`chat:room:${room_id}`);
        }
        roomSocketMap.get(room_id)?.add(ws);
      }
    } catch (err) {
      console.error("[WS] Failed to auto-subscribe user to rooms:", err);
    }

    ws.on("message", async (rawPayload) => {
      try {
        const parsedJson = JSON.parse(rawPayload.toString());
        const result = wsMessageSchema.safeParse(parsedJson);

        if (!result.success) {
          ws.send(
            JSON.stringify({
              event: "ERROR",
              error: z.flattenError(result.error).fieldErrors,
            })
          );
          return;
        }

        const { roomId, content, messageType } = result.data.data;

        const [membership] = await sql`
          SELECT room_id FROM room_members
          WHERE room_id = ${roomId} AND user_id = ${ws.userId!}
        `;

        if (!membership) {
          ws.send(
            JSON.stringify({
              event: "ERROR",
              error: "Unauthorized room access",
            })
          );
          return;
        }

        if (!roomSocketMap.has(roomId)) {
          roomSocketMap.set(roomId, new Set());
          await redisSub.subscribe(`chat:room:${roomId}`);
        }
        roomSocketMap.get(roomId)?.add(ws);

        const [insertedMessage] = await sql`
          INSERT INTO messages (room_id, sender_id, content, message_type)
          VALUES (${roomId}, ${ws.userId!}, ${content}, ${messageType})
          RETURNING id, room_id, sender_id, content, message_type, created_at
        `;

        const outBoundFrame = {
          event: "NEW_MESSAGE",
          data: {
            ...insertedMessage,
            username: ws.username,
          },
        };

        await redis.publish(`chat:room:${roomId}`, JSON.stringify(outBoundFrame));
      } catch (err) {
        ws.send(
          JSON.stringify({
            event: "ERROR",
            error: "Failed to process message frame",
          })
        );
      }
    });

    ws.on("close", () => {
      console.log(`[WS] Client Disconnected! User ID: ${ws.userId}`);

      for (const [roomId, sockets] of roomSocketMap.entries()) {
        sockets.delete(ws);
        if (sockets.size === 0) {
          redisSub.unsubscribe(`chat:room:${roomId}`);
          roomSocketMap.delete(roomId);
        }
      }
    });
  });

  return wss;
};