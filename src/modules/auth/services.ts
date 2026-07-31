import { sql } from "@/database";
import type { LoginSchemaType, RegisterSchemaType } from "./validation";
import { AppError, isPostgresError } from "@/errors";
import { signJWT } from "@/utils/jwt";

const registerService = async (input: RegisterSchemaType) => {
  try {
    const hashedPass = await Bun.password.hash(input.password);

    const [user] = await sql`
      INSERT INTO users (username, email, password)
      VALUES (${input.username}, ${input.email}, ${hashedPass})
      RETURNING id, username, email, created_at
    `;

    if (!user) {
      throw new AppError("Failed to create user record", 500)
    }

    return { user };
  } catch (err) {
    if (
      isPostgresError(err) &&
      err.name === "PostgresError" &&
      err.code === '23505'
    ) {
      throw new AppError("User or email already exists", 409)
    }

    throw err;
  }
}

const loginService = async (input: LoginSchemaType) => {
  try {
    const [user] = await sql`
      SELECT id, email, password, created_at
      FROM users
      WHERE email = ${input.email}
    `;

    const isPasswordValid = user
      ? await Bun.password.verify(input.password, user.password)
      : false;

    if (!user || !isPasswordValid) {
      throw new AppError("Invalid email or password", 401);
    }

    const token = signJWT({
      userId: user.id,
      username: user.username,
    })

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        created_at: user.created_at,
      }
    };
  } catch (err) {
    throw err;
  }
}

export { registerService, loginService }