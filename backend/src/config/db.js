import mongoose from "mongoose";
import { Config } from "./config.js";

export default async function connectDB() {
  const uri = Config.databaseUrl;
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  console.log("MongoDB connected");
}
