import mongoose from "mongoose";

const alertSchema = new mongoose.Schema({
  websiteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Website",
    required: true,
    index: true,
  },
  location: {
    type: String,
    required: true,
    index: true,
  },
  message: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

alertSchema.index({ websiteId: 1, location: 1, createdAt: -1 });

export default mongoose.model("Alert", alertSchema);
