import express from "express";
import { errorHandler } from "./middlewares";
import { authRouter } from "./modules/auth/router";
import { roomRouter } from "./modules/rooms/router";
import { authMiddleware } from "./middlewares/authMiddleware";

const app = express();

app.use(express.json());

app.get("/", async (req, res) => {
  res.status(200).json({ message: "Hello, World!" });
})

// Routers
app.use("/auth", authRouter);
app.use("/rooms", authMiddleware, roomRouter);

app.use(errorHandler)

export { app };
