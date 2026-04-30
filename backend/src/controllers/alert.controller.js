import Alert from "../models/Alert.js";
import Website from "../models/Website.js";

export async function getAlerts(req, res, next) {
  try {
    const website = await Website.findOne({ _id: req.params.websiteId, userId: req.user._id });
    if (!website) {
      return res.status(404).json({ message: "Website not found" });
    }

    const alerts = await Alert.find({ websiteId: website._id }).sort({ createdAt: -1 }).limit(200);
    res.json(alerts);
  } catch (error) {
    next(error);
  }
}
