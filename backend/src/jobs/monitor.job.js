import cron from "node-cron";
import { monitorAllWebsites } from "../services/monitor.service.js";
import { Config } from "../config/config.js";

let task;

export function startMonitoringJob() {
  const schedule = Config.monitor.cron;

  if (task) return task;

  task = cron.schedule(schedule, async () => {
    try {
      const logs = await monitorAllWebsites();
      console.log(`Monitoring job completed. Logs created: ${logs.length}`);
    } catch (error) {
      console.error("Monitoring job failed:", error.message);
    }
  });

  console.log(`Monitoring job scheduled with cron: ${schedule}`);
  return task;
}
