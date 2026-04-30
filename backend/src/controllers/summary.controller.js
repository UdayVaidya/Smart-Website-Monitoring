import { generateIncidentSummary } from "../services/summary.service.js";

export async function getSummary(req, res, next) {
  try {
    const summary = await generateIncidentSummary(req.params.monitorId);
    res.json({ summary });
  } catch (error) {
    next(error);
  }
}
