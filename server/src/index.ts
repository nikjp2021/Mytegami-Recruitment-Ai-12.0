import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth";
import analysesRoutes from "./routes/analyses";
import webhookRoutes from "./routes/webhooks";
import integrationRoutes from "./routes/integrations";
import jobPostRoutes from "./routes/jobPosts";
import orgRoutes from "./routes/orgs";
import inviteRoutes from "./routes/invites";
import bulkRoutes from "./routes/bulk";

const app = express();
const PORT = parseInt(process.env.PORT || "3001", 10);

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:3000"],
    credentials: true,
  })
);
app.use(express.json({ limit: "5mb" }));

// ─── Health check ──────────────────────────────────────────────────

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ─── Routes ────────────────────────────────────────────────────────

app.use("/api/auth", authRoutes);
app.use("/api/orgs", orgRoutes);
app.use("/api", inviteRoutes);
app.use("/api/analyses", analysesRoutes);
app.use("/api/webhooks", webhookRoutes);
app.use("/api/integrations", integrationRoutes);
app.use("/api/job-posts", jobPostRoutes);
app.use("/api/bulk", bulkRoutes);

// ─── Start ─────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`🚀  Server running on http://localhost:${PORT}`);
});
