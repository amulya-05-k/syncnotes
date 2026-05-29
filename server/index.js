const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
require("dotenv").config();
const uploadRoute = require("./routes/upload");

// Ensure OPENAI_API_KEY is set. If not, fall back to the embedded API key.
// NOTE: Keeping secrets in source is not recommended for production.
if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY.startsWith("your_api")) {
    // Embedded key (from user) — replace only if env is missing or placeholder
    process.env.OPENAI_API_KEY = "your_actual_api_key_here";
    console.log("Using embedded OpenAI API key from source. (Replace with env var for safety)");
}

// ─── Create Express App ─────────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 5000;

// ─── Ensure uploads directory exists ────────────────────────────────
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// ─── Middleware ──────────────────────────────────────────────────────
// Enable CORS so the Next.js frontend (port 3000) can talk to this server (port 5000)
app.use(
    cors({
        origin: "http://localhost:3000",
        methods: ["GET", "POST"],
    })
);

// Parse JSON bodies (for any future endpoints)
app.use(express.json());

// ─── Routes ─────────────────────────────────────────────────────────
// Health check
app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", message: "SyncNotes backend is running" });
});

// Upload endpoint
app.use("/api/upload", uploadRoute);

// ─── Error Handling ─────────────────────────────────────────────────
// Catch Multer errors (file too large, wrong type, etc.)
app.use((err, _req, res, _next) => {
    if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({ error: "File is too large. Maximum size is 50 MB." });
    }
    if (err.message) {
        return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: "Internal server error" });
});

// ─── Start Server ───────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`\n🚀 SyncNotes backend running at http://localhost:${PORT}`);
    console.log(`   POST /api/upload  — upload audio file`);
    console.log(`   GET  /api/health  — health check\n`);
});
