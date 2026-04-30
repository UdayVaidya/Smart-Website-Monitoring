import axios from "axios";
import Log from "../models/Log.js";
import Monitor from "../models/Monitor.js";

function buildFallbackSummary(monitor, logs) {
  if (logs.length === 0) {
    return `No monitoring data is available yet for ${monitor.name}.`;
  }

  const downLogs = logs.filter((log) => log.status === "down");
  const uptime = (((logs.length - downLogs.length) / logs.length) * 100).toFixed(2);
  const averageLatency = Math.round(logs.reduce((sum, log) => sum + log.latency, 0) / logs.length);
  const affectedRegions = [...new Set(downLogs.map((log) => log.region))];

  if (downLogs.length === 0) {
    return `${monitor.name} is healthy. Uptime is ${uptime}% across ${logs.length} checks with average latency of ${averageLatency}ms.`;
  }

  return `${monitor.name} had ${downLogs.length} failed checks. Regions affected: ${affectedRegions.join(", ")}. Uptime is ${uptime}% and average latency is ${averageLatency}ms.`;
}

function serializeLogs(logs) {
  return logs.map((log) => ({
    region: log.region,
    status: log.status,
    latency: log.latency,
    checkedAt: log.checkedAt,
  }));
}

export async function generateIncidentSummary(monitorId) {
  const monitor = await Monitor.findById(monitorId);
  if (!monitor) {
    return "Monitor not found for summary generation.";
  }

  const logs = await Log.find({ monitorId }).sort({ checkedAt: -1 }).limit(20);
  const fallbackSummary = buildFallbackSummary(monitor, logs);

  if (!process.env.AI_API_URL || !process.env.AI_API_KEY) {
    return fallbackSummary;
  }

  try {
    const response = await axios.post(
      process.env.AI_API_URL,
      {
        model: process.env.AI_MODEL || "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a DevOps assistant. Summarize recent website monitoring logs into a short, concise root-cause analysis paragraph suitable for an alert message. Do not include introductory text, just the summary.",
          },
          {
            role: "user",
            content: `Monitor: ${monitor.name} (${monitor.url}). Recent Logs: ${JSON.stringify(serializeLogs(logs))}`,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.AI_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 10000,
      }
    );

    return response.data?.choices?.[0]?.message?.content || fallbackSummary;
  } catch (_error) {
    return fallbackSummary;
  }
}
