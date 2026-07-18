require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/auth");
const cropRoutes = require("./routes/crops");
const labourRoutes = require("./routes/labour");
const transportRoutes = require("./routes/transport");
const dealerRoutes = require("./routes/dealers");
const financeRoutes = require("./routes/finance");
const aiRoutes = require("./routes/ai");

// Make sure the DB file + tables exist, and seed demo data on first run.
require("./db/database");
require("./db/seed")();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json({ limit: "8mb" })); // images as base64 need a higher limit than default

// Global rate limit as a safety net; /api/ai/* has its own stricter limiter.
app.use(rateLimit({ windowMs: 60 * 1000, max: 120 }));

app.get("/api/health", (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

app.use("/api/auth", authRoutes);
app.use("/api/crops", cropRoutes);
app.use("/api/labour", labourRoutes);
app.use("/api/transport", transportRoutes);
app.use("/api/dealers", dealerRoutes);
app.use("/api/finance", financeRoutes);
app.use("/api/ai", aiRoutes);

// Any /api/* path that didn't match a router above is an unknown API route.
app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

// Serve the built frontend (see ../public) as static files.
const PUBLIC_DIR = path.join(__dirname, "..", "public");
app.use(express.static(PUBLIC_DIR));
app.get("*", (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

// Centralized error handler so unexpected errors don't crash the process.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "সার্ভারে একটি সমস্যা হয়েছে" });
});

app.listen(PORT, () => {
  console.log(`✅ NADE Platform server running at http://localhost:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn("⚠️  ANTHROPIC_API_KEY not set — AI features (chat, disease diagnosis, etc.) will not work until you set it in .env");
  }
});
