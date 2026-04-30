import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import configurePassport from "./src/config/passport.js";
import { startMonitoringJob } from "./src/jobs/monitor.job.js";

const port = process.env.PORT || 5000;

async function startServer() {
  await connectDB();
  configurePassport();
  startMonitoringJob();


  app.listen(port, () => {
    console.log(`API server listening on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
