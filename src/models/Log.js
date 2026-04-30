import mongoose from "mongoose";

const LogSchema = new mongoose.Schema({
  monitorId: mongoose.Types.ObjectId,
  region: String,
  status: String,
  statusCode: Number,
  latency: Number,
  errorMessage: String,
  checkedAt: { type: Date, default: Date.now }
});
LogSchema.index({ monitorId: 1, checkedAt: -1 });

export default mongoose.model("Log", LogSchema);
