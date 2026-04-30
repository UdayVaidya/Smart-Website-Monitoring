import IORedis from "ioredis";
import { Config } from "./config.js";

export const redisConnection = new IORedis({
  host: Config.redis.host || "127.0.0.1",
  port: Number(Config.redis.port || 6379),
  password: Config.redis.password || undefined,
  maxRetriesPerRequest: null,
});


redisConnection.on("error", (err) => {
  console.error("Redis connection error:", err);
});

redisConnection.on("connect", () => {
  console.log("Redis connected");
});

redisConnection.on("reconnecting", () => {
  console.log("Redis reconnecting...");
});

