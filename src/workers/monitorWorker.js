import { Worker } from "bullmq";
import axios from "axios";
import { redisConnection } from "../config/redis.js";
import Monitor from "../models/Monitor.js";
import Log from "../models/Log.js";
import { handleIncident } from "../services/incident.service.js";

new Worker(
  "monitor-queue",
  async (job) => {
    const { monitorId } = job.data;

    const monitor = await Monitor.findById(monitorId);
    if (!monitor || !monitor.isActive) return;

    const start = Date.now();
    let status = "down";
    let statusCode = null;
    let latency = null;
    let errorMessage = null;

    try {
      const res = await axios({
        url: monitor.url,
        method: monitor.method || "GET",
        timeout: monitor.timeout || 5000,
        validateStatus: () => true // capture non-2xx
      });

      latency = Date.now() - start;
      statusCode = res.status;

      status =
        res.status === monitor.expectedStatus ? "up" : "down";
    } catch (err) {
      latency = Date.now() - start;
      errorMessage = err.message;
      status = "down";
    }

    // 1) save log
    await Log.create({
      monitorId,
      region: "india", // or dynamic
      status,
      statusCode,
      latency,
      errorMessage
    });

    // 2) incident logic
    await handleIncident(monitorId, status);
  },
  {
    connection: redisConnection,
    concurrency: 5
  }
);
