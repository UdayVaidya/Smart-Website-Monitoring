import Log from "../models/Log.js";
import Incident from "../models/Incident.js";
import Monitor from "../models/Monitor.js";
import { deliverWebhookAlerts } from "./alert.service.js";
import { generateIncidentSummary } from "./summary.service.js";

export const handleIncident = async (monitorId, currentStatus) => {
  // last 3 logs
  const lastLogs = await Log.find({ monitorId })
    .sort({ checkedAt: -1 })
    .limit(3);

  const allDown = lastLogs.length === 3 &&
                  lastLogs.every(l => l.status === "down");

  let ongoing = await Incident.findOne({
    monitorId,
    status: "ongoing"
  });

  // 🔴 create incident
  if (allDown && !ongoing) {
    await Incident.create({
      monitorId,
      status: "ongoing",
      startedAt: new Date(),
      failureCount: 3,
      severity: "critical"
    });

    const monitor = await Monitor.findById(monitorId);
    const summary = await generateIncidentSummary(monitorId);
    
    await deliverWebhookAlerts(
      `🚨 *INCIDENT TRIGGERED*: ${monitor?.name} (${monitor?.url}) is DOWN!\n\n*AI Summary*: ${summary}`
    );
  }

  // 🟢 resolve incident
  if (currentStatus === "up" && ongoing) {
    ongoing.status = "resolved";
    ongoing.resolvedAt = new Date();
    await ongoing.save();

    const monitor = await Monitor.findById(monitorId);
    await deliverWebhookAlerts(
      `✅ *INCIDENT RESOLVED*: ${monitor?.name} (${monitor?.url}) is back UP.\nDowntime lasted from ${ongoing.startedAt.toISOString()} to ${ongoing.resolvedAt.toISOString()}.`
    );
  }
};
