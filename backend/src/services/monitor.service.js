import axios from "axios";
import Website from "../models/Website.js";
import Log from "../models/Log.js";
import { maybeCreateAlert } from "./alert.service.js";
import { Config } from "../config/config.js";

const latencyOffsets = {
  India: 0,
  US: 200,
  Europe: 100,
};

function getErrorLatency(startTime, location) {
  return Date.now() - startTime + (latencyOffsets[location] || 0);
}

export async function checkWebsiteFromLocation(website, location) {
  const startTime = Date.now();

  try {
    const response = await axios.get(website.url, {
      timeout: Config.monitor.timeoutMs,
      validateStatus: () => true,
    });

    const latency = Date.now() - startTime + (latencyOffsets[location] || 0);
    return {
      websiteId: website._id,
      location,
      status: response.status >= 200 && response.status < 400 ? "UP" : "DOWN",
      latency,
    };
  } catch (_error) {
    return {
      websiteId: website._id,
      location,
      status: "DOWN",
      latency: getErrorLatency(startTime, location),
    };
  }
}

export async function monitorWebsite(website) {
  const logs = [];

  for (const location of website.locations) {
    const result = await checkWebsiteFromLocation(website, location);
    const log = await Log.create(result);
    logs.push(log);

    if (log.status === "DOWN") {
      await maybeCreateAlert(website, location);
    }
  }

  return logs;
}

export async function monitorAllWebsites() {
  const websites = await Website.find();
  const results = [];

  for (const website of websites) {
    results.push(await monitorWebsite(website));
  }

  return results.flat();
}
