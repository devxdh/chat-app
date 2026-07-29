import postgres from "postgres";

const DB_URL = process.env.DATABASE_URL

if (!DB_URL || DB_URL === "") {
  throw new Error("[ENV] DB_URL is not loaded!");
}

export const sql = postgres(DB_URL);

export async function InjectDDL() {
  try {
    await sql.begin(async (tx) => {
      console.log("Injecting DDL...");

      await tx`
        CREATE TABLE IF NOT EXISTS users (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          username VARCHAR(50) UNIQUE NOT NULL,
          email VARCHAR(254) UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await tx`
        CREATE TABLE IF NOT EXISTS rooms (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          name VARCHAR(200),
          type VARCHAR(10) NOT NULL CHECK (type IN ('DIRECT', 'GROUP')),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await tx`
        CREATE TABLE IF NOT EXISTS messages (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
          sender_id UUID REFERENCES users(id) ON DELETE CASCADE,
          content TEXT NOT NULL,
          message_type VARCHAR(10) CHECK (message_type IN ('TEXT', 'IMAGE', 'SYSTEM')),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await tx`
        CREATE TABLE IF NOT EXISTS room_members (
          room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          role VARCHAR(10) CHECK (role IN ('ADMIN', 'MEMBER')),
          joined_at TIMESTAMPTZ DEFAULT NOW(),
          last_read_message_id UUID REFERENCES messages(id) ON DELETE SET NULL,
          PRIMARY KEY (room_id, user_id)
        )
      `;

      await tx`
        CREATE INDEX IF NOT EXISTS idx_messages_room_created 
        ON messages (room_id, created_at DESC);
      `
      console.log("DDL Injection succeeded!");
    })
  } catch (err) {
    console.error("[DB] Error Occured: ", err)
    process.exit(1);
  }
}
