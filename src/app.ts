import express from "express";
import { errorHandler } from "./middlewares";
import { authRouter } from "./modules/auth/router";
import { chatRouter } from "./modules/chat/router";
import { authMiddleware } from "./middlewares/authMiddleware";

const app = express();

app.use(express.json());

app.get("/", async (req, res) => {
  res.status(200).json({ message: "Hello, World!" });
})

// Routers
app.use("/auth", authRouter);
app.use("/chat", authMiddleware, chatRouter);

app.use(errorHandler)

export { app };
