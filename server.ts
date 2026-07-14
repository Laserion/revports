import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { analyzeReport } from "./api/_gemini";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API Endpoint to analyze diagnostic reports
app.post("/api/analyze", async (req, res) => {
  try {
    const { reportText, customPorts, serverHost } = req.body;

    if (!reportText) {
      return res.status(400).json({ error: "No report text provided to analyze." });
    }

    const analysis = await analyzeReport(reportText, customPorts, serverHost);

    res.json({ analysis });
  } catch (error: any) {
    console.error("Error calling Gemini API:", error);
    res.status(500).json({ 
      error: "Error interno al analizar los datos con Gemini AI.", 
      details: error.message 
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
