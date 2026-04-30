import Website, { allowedLocations } from "../models/Website.js";
import { scheduleWebsiteMonitor } from "../queues/monitorQueue.js";

function isValidUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (_error) {
    return false;
  }
}

function normalizeLocations(locations) {
  if (!Array.isArray(locations) || locations.length === 0) {
    return allowedLocations;
  }

  const uniqueLocations = [...new Set(locations)];
  const invalidLocation = uniqueLocations.find((location) => !allowedLocations.includes(location));
  if (invalidLocation) {
    const error = new Error(`Invalid location: ${invalidLocation}`);
    error.status = 400;
    throw error;
  }

  return uniqueLocations;
}

export async function createWebsite(req, res, next) {
  try {
    const { name, url, locations } = req.body;

    if (!name || !url) {
      return res.status(400).json({ message: "name and url are required" });
    }

    if (!isValidUrl(url)) {
      return res.status(400).json({ message: "url must be a valid http or https URL" });
    }

    const website = await Website.create({
      userId: req.user._id,
      name,
      url,
      locations: normalizeLocations(locations),
    });

    try {
      await scheduleWebsiteMonitor(website);
    } catch (queueError) {
      console.error("Failed to schedule website monitor:", queueError.message);
    }

    res.status(201).json(website);
  } catch (error) {
    next(error);
  }
}

export async function listWebsites(req, res, next) {
  try {
    const websites = await Website.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(websites);
  } catch (error) {
    next(error);
  }
}
