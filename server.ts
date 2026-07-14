import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { buildDiagnosticPrompt, validateAnalyzeInput, MAX_REPORT_LENGTH } from "./diagnostic";

dotenv.config();

const app = express();
const PORT = 3000;

// Cap request body size to bound abuse of the diagnostic endpoint.
app.use(express.json({ limit: Math.ceil((MAX_REPORT_LENGTH * 2) / 1024) + "kb" }));

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API Endpoint to analyze diagnostic reports
app.post("/api/analyze", async (req, res) => {
  const validation = validateAnalyzeInput(req.body);
  if (validation.error || !validation.value) {
    return res.status(400).json({ error: validation.error });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: buildDiagnosticPrompt(validation.value),
    });

    res.json({ analysis: response.text });
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    res.status(500).json({
      error: "Error interno al analizar los datos con Gemini AI.",
    });
  }
});

// Configure Vite or Serve Static Production build
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Diagnostic Server running on http://localhost:${PORT}`);
  });
}

setupVite();
