import Log from "../models/Log.js";
import Monitor from "../models/Monitor.js";
import { Config } from "../config/config.js";
import { aiService } from "./ai.service.js";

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
    statusCode: log.statusCode,
    errorMessage: log.errorMessage,
  }));
}

export async function generateIncidentSummary(monitorId) {
  const monitor = await Monitor.findById(monitorId);
  if (!monitor) {
    return "Monitor not found for summary generation.";
  }

  const logs = await Log.find({ monitorId }).sort({ checkedAt: -1 }).limit(20);
  const fallbackSummary = buildFallbackSummary(monitor, logs);

  if (!Config.ai.apiKey) {
    return fallbackSummary;
  }

  try {
    const serialized = serializeLogs(logs);
    const aiSummary = await aiService.generateIncidentSummary(monitor, serialized);
    return aiSummary || fallbackSummary;
  } catch (_error) {
    return fallbackSummary;
  }
}
