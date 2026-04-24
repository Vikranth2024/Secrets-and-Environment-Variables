// src/index.js
// NoteVault API — Express Server Entry Point

require("dotenv").config();
const express = require("express");
const cors = require("cors");

// Import routes
const authRoutes = require("./routes/auth");
const notesRoutes = require("./routes/notes");
const healthRoutes = require("./routes/health");

// ============================================================
// FIX #3: validateEnv() — checks that all critical environment
// variables are defined BEFORE the server starts.
// If any are missing, it logs a clear error and exits.
// This prevents the app from booting in a broken state.
// ============================================================
function validateEnv() {
  const required = ["DATABASE_URL", "JWT_SECRET"];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error(
      `❌ FATAL: Missing required environment variables: ${missing.join(", ")}`
    );
    console.error(
      "💡 Hint: Copy .env.example to .env and fill in the values, or set them in your Render dashboard."
    );
    process.exit(1);
  }

  console.log("✅ All required environment variables are set.");
}

// Run validation before anything else
validateEnv();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);

// Root route
app.get("/", (req, res) => {
  res.json({
    name: "NoteVault API",
    version: "1.0.0",
    docs: "/api/health",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error." });
});

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 NoteVault API running on port ${PORT}`);
});
