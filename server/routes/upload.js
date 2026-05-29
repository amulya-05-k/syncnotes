const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const OpenAI = require("openai");

const router = express.Router();

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// ─── Multer Configuration ───────────────────────────────────────────
// Store uploaded files in server/uploads/ with a unique timestamped name
const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, path.join(__dirname, "..", "uploads"));
    },
    filename: (_req, file, cb) => {
        const uniqueName = `${Date.now()}-${file.originalname}`;
        cb(null, uniqueName);
    },
});

// Only accept .mp3 and .wav files
const fileFilter = (_req, file, cb) => {
    const allowed = [".mp3", ".wav"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error("Only .mp3 and .wav files are allowed"), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB max
});

// ─── POST /api/upload ───────────────────────────────────────────────
// Accepts an audio file, transcribes it with Whisper, and summarizes with GPT
router.post("/", upload.single("audio"), async (req, res) => {
    // Guard: ensure a valid OpenAI key is available
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY.startsWith("your_api")) {
        return res.status(500).json({
            error: "Missing or invalid OPENAI_API_KEY. Set OPENAI_API_KEY=sk-... in server/.env and restart the server."
        });
    }

    // Check that a file was actually sent
    if (!req.file) {
        return res.status(400).json({ error: "No audio file provided. Send a file with field name 'audio'." });
    }

    const filePath = req.file.path;
    console.log(`✔ Received file: ${req.file.originalname} (${(req.file.size / 1024).toFixed(1)} KB)`);

    try {
        // Step 1: Transcribe audio using Whisper
        console.log("📝 Transcribing audio with Whisper...");
        const transcriptionResponse = await openai.audio.transcriptions.create({
            file: fs.createReadStream(filePath),
            model: "whisper-1",
            language: "en",
        });

        const fullTranscript = transcriptionResponse.text;
        console.log("✓ Transcription complete");

        // Step 2: Generate summary and action items using GPT
        console.log("🤖 Generating summary and action items with GPT...");
        const gptResponse = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: `You are a meeting assistant. Analyze the meeting transcript and provide:
1. A concise summary (5-7 bullet points)
2. Action items with assigned person and due date

Format your response as JSON with this exact structure:
{
  "summary": ["point 1", "point 2", ...],
  "actionItems": [
    {"task": "task description", "assignedTo": "name", "dueDate": "YYYY-MM-DD"}
  ]
}`,
                },
                {
                    role: "user",
                    content: `Meeting transcript:\n\n${fullTranscript}`,
                },
            ],
        });

        const analysisText = gptResponse.choices[0].message.content;
        let analysis = JSON.parse(analysisText);

        // Step 3: Format transcript as speaker entries (simple speaker detection)
        const transcriptEntries = formatTranscript(fullTranscript);

        // Clean up uploaded file
        fs.unlinkSync(filePath);

        // Return results
        res.json({
            success: true,
            fileName: req.file.originalname,
            transcript: transcriptEntries,
            summary: analysis.summary || [],
            actionItems: analysis.actionItems || [],
        });
    } catch (err) {
        // Clean up file on error
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        console.error("Processing error:", err.message);
        res.status(500).json({
            error: err.message || "Failed to process audio file",
        });
    }
});

// Helper function to format transcript (basic speaker detection)
function formatTranscript(text) {
    const lines = text.split("\n").filter((line) => line.trim());
    const entries = [];

    for (const line of lines) {
        // Try to detect speaker name (simple pattern: "Name: message")
        const match = line.match(/^(.+?):\s*(.+)$/);
        if (match) {
            entries.push({
                speaker: match[1].trim(),
                text: match[2].trim(),
            });
        } else if (line.trim()) {
            entries.push({
                speaker: "Speaker",
                text: line.trim(),
            });
        }
    }

    return entries;
}

module.exports = router;
