import { Queue } from "bullmq";
import { redisConnection } from "../config/redis.js";

export const monitorQueue = new Queue("monitor-queue", {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: "exponential", delay: 2000 }
  }
});

export async function scheduleWebsiteMonitor(website) {
  try {
    // Schedule a monitoring job for each location
    const monitoringJobs = website.locations.map((location) => ({
      name: `monitor-${website._id}-${location}`,
      data: {
        websiteId: website._id,
        url: website.url,
        location: location,
        name: website.name
      },
      opts: {
        repeat: {
          pattern: "*/5 * * * *" // Run every 5 minutes
        }
      }
    }));

    // Add jobs to the queue
    for (const job of monitoringJobs) {
      await monitorQueue.add(job.name, job.data, job.opts);
    }

    console.log(`Scheduled monitoring for website: ${website.name} at ${website.locations.length} locations`);
  } catch (error) {
    console.error("Error scheduling website monitor:", error);
    throw error;
  }
}
