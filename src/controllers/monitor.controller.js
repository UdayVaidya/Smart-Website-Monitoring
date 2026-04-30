import { monitorQueue } from "../queues/monitorQueue.js";
import Monitor from "../models/Monitor.js";

export const createMonitor = async (req, res) => {
  try {
    const { name, url, interval = 30000, timeout = 5000 } = req.body;

    const monitor = await Monitor.create({
      userId: req.user._id,
      name, url, interval, timeout
    });

    // unique jobId so you can update/remove later
    const jobId = `monitor:${monitor._id}`;

    await monitorQueue.add(
      "check",
      { monitorId: monitor._id },
      {
        jobId,
        repeat: { every: interval },
        removeOnComplete: true,
        removeOnFail: 1000
      }
    );

    res.json(monitor);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteMonitor = async (req, res) => {
  try {
    const { id } = req.params;

    await Monitor.findByIdAndUpdate(id, { isActive: false });

    // remove repeatable job
    const jobId = `monitor:${id}`;
    const reps = await monitorQueue.getRepeatableJobs();
    for (const r of reps) {
      if (r.id === jobId) {
        await monitorQueue.removeRepeatableByKey(r.key);
      }
    }

    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
