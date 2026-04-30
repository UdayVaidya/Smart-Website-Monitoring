import Log from "../models/Log.js";
import Incident from "../models/Incident.js";

export const getLogs = async (req, res) => {
  try {
    const { monitorId } = req.params;
    const logs = await Log.find({ monitorId }).sort({ checkedAt: -1 }).limit(100);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getIncidents = async (req, res) => {
  try {
    const { monitorId } = req.params;
    const incidents = await Incident.find({ monitorId }).sort({ startedAt: -1 });
    res.json(incidents);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getMetrics = async (req, res) => {
  try {
    const { monitorId } = req.params;
    const logs = await Log.find({ monitorId }).limit(1000);
    if (!logs.length) {
      return res.json({ uptime: 0, totalChecks: 0 });
    }
    const up = logs.filter(l => l.status === "up").length;
    const uptime = (up / logs.length) * 100;
    
    res.json({ uptime, totalChecks: logs.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
