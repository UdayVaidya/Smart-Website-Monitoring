import Log from "../models/Log.js";
import Website from "../models/Website.js";

export async function getLogs(req, res, next) {
  try {
    const website = await Website.findOne({ _id: req.params.websiteId, userId: req.user._id });
    if (!website) {
      return res.status(404).json({ message: "Website not found" });
    }

    const limit = Math.min(Number(req.query.limit || 100), 500);
    const logs = await Log.find({ websiteId: website._id }).sort({ timestamp: -1 }).limit(limit);
    res.json(logs);
  } catch (error) {
    next(error);
  }
}
