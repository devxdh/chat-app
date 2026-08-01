import type { RequestHandler } from "express";
import { loginService, registerService } from "./services";

const register: RequestHandler = async (req, res, next) => {
  try {
    const data = await registerService(req.body);

    return res.status(201).json({
      status: "success",
      message: "User created successfully!",
      data,
    });
  } catch (err) {
    next(err);
  }
}

const login: RequestHandler = async (req, res, next) => {
  try {
    const data = await loginService(req.body);

    return res.status(200).json({
      status: "success",
      message: "User logged in successfully!",
      data,
    })
  } catch (err) {
    next(err);
  }
}

export { register, login }