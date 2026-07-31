import express from "express";
import { errorHandler } from "./middlewares";
import { authRouter } from "./modules/auth/router";

const app = express();

app.use(express.json());

app.get("/", async (req, res) => {
  res.json({ message: "Hello, World!" }).status(200)
})

// Routers
app.use("/auth", authRouter);

app.use(errorHandler)

export { app };
