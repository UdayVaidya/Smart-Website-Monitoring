import { Queue } from "bullmq";
import { redisConnection } from "../config/redis.js";

export const monitorQueue = new Queue("monitor-queue", {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: "exponential", delay: 2000 }
  }
});
