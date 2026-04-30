import mongoose from "mongoose";

const IncidentSchema = new mongoose.Schema({
  monitorId: mongoose.Types.ObjectId,
  status: String,
  startedAt: Date,
  resolvedAt: Date,
  failureCount: Number,
  severity: String
});

export default mongoose.model("Incident", IncidentSchema);
