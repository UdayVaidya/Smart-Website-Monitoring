import mongoose from "mongoose";

const allowedLocations = ["India", "US", "Europe"];

const websiteSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  url: {
    type: String,
    required: true,
    trim: true,
  },
  locations: {
    type: [String],
    enum: allowedLocations,
    default: ["India", "US", "Europe"],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export { allowedLocations };
export default mongoose.model("Website", websiteSchema);
