import * as z from "zod";

export const createRoomSchema = z.object({
  type: z
    .enum(
      ["GROUP", "DIRECT"],
      { message: "type can only be 'GROUP' or 'DIRECT'" }
    ),
  name: z
    .string()
    .min(3, { message: "Room name must be at least 3 characters long" })
    .max(100, { message: "Room name cannot exceed 100 characters" })
    .optional(),
  targetUserId: z
    .uuid({ message: "Invalid UUID format for targetUserId" })
    .optional()
}).superRefine((data, ctx) => {

  // DIRECT room rules
  if (data.type === "DIRECT") {
    if (data.name) {
      ctx.addIssue({
        code: "custom",
        message: "Direct rooms cannot have a name",
        path: ["name"],
      });
    }

    if (!data.targetUserId) {
      ctx.addIssue({
        code: "custom",
        message: "targetUserId is required for direct rooms",
        path: ["targetUserId"],
      });
    }
  }

  // GROUP room rules
  if (data.type === "GROUP") {
    if ((!data.name || data.name.trim() === "")) {
      ctx.addIssue({
        code: "custom",
        message: "Group rooms must have a name",
        path: ["name"],
      });
    }

    if (data.targetUserId) {
      ctx.addIssue({
        code: "custom",
        message: "targetUserId is not allowed when creating a group room",
        path: ["targetUserId"],
      });
    }
  }
});

export const roomIdSchema = z.object({
  roomId: z.uuid({ message: "roomId must be a UUID" })
})

export const wsMessageSchema = z.object({
  event: z.literal("SEND_MESSAGE"),
  data: z.object({
    roomId: z.uuid({ message: "Invalid room ID" }),
    content: z.string().min(1, { message: "Message content cannot be empty" }),
    messageType: z.enum(["TEXT", "IMAGE", "SYSTEM"]).default("TEXT"),
  }),
});

export const getMessagesSchema = z.object({
  page: z.coerce
    .number()
    .min(1, { message: "Limit must be at least 1" })
    .default(1),
  limit: z.coerce
    .number()
    .min(1, { message: "Limit must be at least 1" })
    .max(100, { message: "Limit cannot exceed 100" })
    .default(20),
})

export type CreateRoomType = z.infer<typeof createRoomSchema>;
export type RoomIdParam = z.infer<typeof roomIdSchema>;
export type wsMessageSchema = z.infer<typeof wsMessageSchema>;
export type GetMessagesType = z.infer<typeof getMessagesSchema>;