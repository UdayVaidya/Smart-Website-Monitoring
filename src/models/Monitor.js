import mongoose from "mongoose";

const MonitorSchema = new mongoose.Schema({
  userId: mongoose.Types.ObjectId,
  name: String,
  url: String,
  method: { type: String, default: "GET" },
  interval: Number,
  timeout: Number,
  expectedStatus: { type: Number, default: 200 },
  isActive: { type: Boolean, default: true }
});

export default mongoose.model("Monitor", MonitorSchema);
