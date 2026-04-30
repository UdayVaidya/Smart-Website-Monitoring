import cors from "cors";
import express from "express";
import passport from "passport";
import authRoutes from "./routes/auth.routes.js";
import websiteRoutes from "./routes/website.routes.js";
import logRoutes from "./routes/log.routes.js";
import alertRoutes from "./routes/alert.routes.js";
import summaryRoutes from "./routes/summary.routes.js";
import monitorRoutes from "./routes/monitor.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import cookieParser from "cookie-parser"
import { Config } from "./config/config.js";

const app = express();

app.use(cors({ origin: Config.frontendUrl || true, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "smart-website-monitoring-platform" });
});

app.get("/api/docs", (_req, res) => {
  const pdfPath = path.join(__dirname, "../docs/API_DOCUMENTATION.pdf");
  res.sendFile(pdfPath);
});


app.use("/api/auth", authRoutes);
app.use("/api/websites", websiteRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/summary", summaryRoutes);
app.use("/api/monitor", monitorRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  });
});

export default app;
