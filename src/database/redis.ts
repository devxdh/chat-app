import Redis from "ioredis";
import { ENV } from "@/config";

export const redis = new Redis(ENV.REDIS_URL);
export const redisSub = new Redis(ENV.REDIS_URL);

redis.on("connect", () => console.log("[REDIS] Connected Successfully."));
redisSub.on("connect", () => console.log("[Redis] Subscriber client connected."));

redis.on("error", (err) => console.error("[REDIS] Client Error: ", err));
redisSub.on("error", (err) => console.error("[Redis Sub Error]:", err));