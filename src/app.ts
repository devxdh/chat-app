import express from "express";
import { errorHandler } from "./middlewares/errorHandler";

const app = express();

app.use(express.json());

app.get("/", async (req, res) => {
  res.json({ message: "Hello, World!" }).status(200)
})

app.use(errorHandler)

export { app };
